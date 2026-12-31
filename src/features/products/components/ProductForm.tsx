import { useRef, useState, type FormEvent } from 'react'
import { Modal } from '../../../shared/components/Modal'
import { CATEGORIES, productFormFields, type FormErrors, type Product, type ProductFormFields } from '../model/catalog'

interface ProductFormProps {
  product?: Product
  onSave: (fields: ProductFormFields, product?: Product) => { errors?: FormErrors; message?: string }
  onClose: () => void
}

export function ProductForm({ product, onSave, onClose }: ProductFormProps) {
  const [fields, setFields] = useState(() => productFormFields(product))
  const [errors, setErrors] = useState<FormErrors>({})
  const [message, setMessage] = useState('')
  const imageInput = useRef<HTMLInputElement>(null)

  function update(field: keyof ProductFormFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = onSave(fields, product)
    setErrors(result.errors ?? {})
    setMessage(result.message ?? '')
    const firstError = Object.keys(result.errors ?? {})[0]
    if (firstError) event.currentTarget.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus()
  }

  function fieldProps(field: keyof ProductFormFields) {
    return {
      id: `product-${field}`,
      name: field,
      value: fields[field],
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? `error-${field}` : undefined,
    }
  }

  function errorFor(field: keyof ProductFormFields) {
    return errors[field] && <span id={`error-${field}`} className="field-error" role="alert">{errors[field]}</span>
  }

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose}>
      <form className="product-form" noValidate onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field span-two" htmlFor="product-name">
            Product name
            <input {...fieldProps('name')} required data-initial-focus onChange={(event) => update('name', event.target.value)} />
            {errorFor('name')}
          </label>
          <label className="form-field" htmlFor="product-sku">
            SKU
            <input {...fieldProps('sku')} required onChange={(event) => update('sku', event.target.value)} />
            {errorFor('sku')}
          </label>
          <label className="form-field" htmlFor="product-category">
            Category
            <select {...fieldProps('category')} required onChange={(event) => update('category', event.target.value)}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
            {errorFor('category')}
          </label>
          <label className="form-field" htmlFor="product-price">
            Price (₹)
            <input {...fieldProps('price')} required inputMode="decimal" onChange={(event) => update('price', event.target.value)} />
            {errorFor('price')}
          </label>
          <label className="form-field" htmlFor="product-quantity">
            Stock quantity
            <input {...fieldProps('quantity')} required inputMode="numeric" onChange={(event) => update('quantity', event.target.value)} />
            {errorFor('quantity')}
          </label>
          <div className="form-field span-two">
            <label htmlFor="product-imagePath">Image path <span className="muted">(optional)</span></label>
            <div className="image-field-controls">
              <input {...fieldProps('imagePath')} ref={imageInput} onChange={(event) => update('imagePath', event.target.value)} />
              {fields.imagePath !== '' && (
                <button type="button" className="button secondary" onClick={() => {
                  update('imagePath', '')
                  imageInput.current?.focus()
                }}>Remove image</button>
              )}
            </div>
            {errorFor('imagePath')}
          </div>
        </div>
        {message && <p className="form-notice" role="alert">{message}</p>}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary">{product ? 'Save changes' : 'Add product'}</button>
        </div>
      </form>
    </Modal>
  )
}
