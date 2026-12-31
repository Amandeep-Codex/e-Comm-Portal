import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import type { Customer } from '../../customers/model/customers'
import type { Product } from '../../products/model/catalog'
import { Modal } from '../../../shared/components/Modal'
import { formatInr } from '../../../shared/money'
import {
  ORDER_STATUSES, lineDiscount, orderFormFields, orderProduct, parseDiscountPercent, parseOrderQuantity,
  type Order, type OrderErrors, type OrderFields, type OrderStatus,
} from '../model/orders'

interface OrderFormProps {
  order?: Order
  customers: Customer[]
  products: Product[]
  onSave: (fields: OrderFields) => { errors?: OrderErrors; message?: string }
  onClose: () => void
}

export function OrderForm({ order, customers, products, onSave, onClose }: OrderFormProps) {
  const [fields, setFields] = useState(() => orderFormFields(order))
  const [lineKeys, setLineKeys] = useState(() => fields.lines.map((_, index) => index))
  const nextLineKey = useRef(fields.lines.length)
  const [errors, setErrors] = useState<OrderErrors>({})
  const [message, setMessage] = useState('')
  const form = useRef<HTMLFormElement>(null)

  const customerOptions = customers.filter(({ id }) => id !== order?.customerId)
  const extraProducts = order?.lines.filter((line) => !products.some(({ id }) => id === line.productId)) ?? []
  const previews = fields.lines.map(({ productId, quantity, discountPercent }) => {
    const product = orderProduct(productId, products, order)
    const subtotal = (product?.unitPricePaise ?? 0) * (parseOrderQuantity(quantity) ?? 0)
    const rate = parseDiscountPercent(discountPercent)
    const discount = Number.isSafeInteger(subtotal) && rate !== null ? lineDiscount(subtotal, rate) : null
    return { product, subtotal, discount, rate }
  })
  const estimatedSubtotal = previews.reduce((total, line) => total + line.subtotal, 0)
  const subtotal = Number.isSafeInteger(estimatedSubtotal) ? estimatedSubtotal : null
  const discount = subtotal !== null && previews.every((line) => line.discount !== null)
    ? previews.reduce((total, line) => total + (line.discount ?? 0), 0)
    : null

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = onSave(fields)
    setErrors(result.errors ?? {})
    setMessage(result.message ?? '')
  }

  function updateLine(index: number, update: Partial<OrderFields['lines'][number]>) {
    setFields((current) => ({ ...current, lines: current.lines.map((line, position) => position === index ? { ...line, ...update } : line) }))
  }

  function addLine() {
    const key = nextLineKey.current
    nextLineKey.current += 1
    setLineKeys((current) => [...current, key])
    setFields((current) => ({ ...current, lines: [...current.lines, { productId: '', quantity: '1', discountPercent: '' }] }))
    setErrors((current) => ({ ...current, lines: undefined, total: undefined }))
  }

  function removeLine(index: number) {
    setLineKeys((current) => current.filter((_, position) => position !== index))
    setFields((current) => ({ ...current, lines: current.lines.filter((_, position) => position !== index) }))
    setErrors((current) => ({ ...current, lines: undefined, total: undefined }))
  }

  return (
    <Modal title={order ? `Edit ${order.number}` : 'Add order'} onClose={onClose}>
      <form ref={form} className="product-form order-form" noValidate onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field">
            Customer
            <select value={fields.customerId} required data-initial-focus aria-invalid={Boolean(errors.customerId)}
              onChange={(event) => setFields({ ...fields, customerId: event.target.value })}>
              <option value="">Choose a customer</option>
              {order && <option value={order.customerId}>{order.customerName} ({order.customerId})</option>}
              {customerOptions.map(({ id, name }) => <option value={id} key={id}>{name} ({id})</option>)}
            </select>
            {errors.customerId && <span className="field-error" role="alert">{errors.customerId}</span>}
          </label>
          <label className="form-field">
            Status
            <select value={fields.status} aria-invalid={Boolean(errors.status)}
              onChange={(event) => setFields({ ...fields, status: event.target.value as OrderStatus })}>
              {ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            {errors.status && <span className="field-error" role="alert">{errors.status}</span>}
          </label>
        </div>
        <fieldset className="order-items">
          <legend>Products</legend>
          {fields.lines.map((line, index) => {
            const lineError = errors.lines?.[index]
            const preview = previews[index]
            const discountError = preview.rate === null ? lineError?.discountPercent : undefined
            return <div className="order-line" key={lineKeys[index]}>
              <label className="form-field order-line-product">
                Product {index + 1}
                <select value={line.productId} required aria-invalid={Boolean(lineError?.productId)}
                  onChange={(event) => updateLine(index, { productId: event.target.value })}>
                  <option value="">Choose a product</option>
                  {products.map(({ id, name, sku }) => <option value={id} key={id}>{name} ({sku})</option>)}
                  {extraProducts.map(({ productId, productName, sku }) =>
                    <option value={productId} key={productId}>{productName} ({sku})</option>)}
                </select>
                {preview.product && <span className="muted order-unit-price">{formatInr(preview.product.unitPricePaise)} each</span>}
                {lineError?.productId && <span className="field-error" role="alert">{lineError.productId}</span>}
              </label>
              <label className="form-field">
                Quantity
                <input value={line.quantity} required inputMode="numeric" aria-label={`Quantity for product ${index + 1}`}
                  aria-invalid={Boolean(lineError?.quantity)} onChange={(event) => updateLine(index, { quantity: event.target.value })} />
                {lineError?.quantity && <span className="field-error" role="alert">{lineError.quantity}</span>}
              </label>
              <label className="form-field">
                Discount (%)
                <input value={line.discountPercent} inputMode="decimal" placeholder="0"
                  aria-label={`Discount (%) for product ${index + 1}`} aria-invalid={Boolean(discountError)}
                  onChange={(event) => updateLine(index, { discountPercent: event.target.value })} />
                {discountError && <span className="field-error" role="alert">{discountError}</span>}
              </label>
              <button className="icon-button order-remove-line" type="button" aria-label={`Remove product ${index + 1}`}
                disabled={fields.lines.length === 1} onClick={() => removeLine(index)}><X size={16} aria-hidden="true" /></button>
              {preview.product && preview.discount !== null && <p className="order-line-total">
                Line total <strong>{formatInr(preview.subtotal - preview.discount)}</strong>
              </p>}
            </div>
          })}
          <button className="button secondary" type="button" onClick={addLine}><Plus size={15} aria-hidden="true" />Add product line</button>
        </fieldset>
        <div className="order-pricing">
          <dl className="order-amounts" aria-live="polite">
            <div><dt>Subtotal</dt><dd>{subtotal === null ? '—' : formatInr(subtotal)}</dd></div>
            <div><dt>Product discounts</dt><dd>{discount === null ? '—' : `${discount ? '−' : ''}${formatInr(discount)}`}</dd></div>
            <div className="order-total"><dt>Order total</dt>
              <dd>{subtotal === null || discount === null ? '—' : formatInr(subtotal - discount)}</dd>
            </div>
          </dl>
        </div>
        {errors.total && <p className="form-notice" role="alert">{errors.total}</p>}
        {message && <p className="form-notice" role="alert">{message}</p>}
        <div className="modal-actions">
          <button className="button secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button primary" type="submit">{order ? 'Save changes' : 'Add order'}</button>
        </div>
      </form>
    </Modal>
  )
}
