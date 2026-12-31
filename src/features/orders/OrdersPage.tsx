import { useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { Modal } from '../../shared/components/Modal'
import { loadCustomers } from '../customers/data/storage'
import type { Product } from '../products/model/catalog'
import { OrderForm } from './components/OrderForm'
import { OrderTable } from './components/OrderTable'
import { loadOrders, saveOrders } from './data/storage'
import { ORDER_STATUSES, filterOrders, validateOrder, type Order, type OrderFields, type OrderStatus } from './model/orders'
import './orders.css'

type OrderDialog = { type: 'form'; order?: Order } | { type: 'delete'; order: Order } | null

export function OrdersPage({ products, query, onClearSearch }: {
  products: Product[]
  query: string
  onClearSearch: () => void
}) {
  const [state, setState] = useState(() => loadOrders())
  const [customers] = useState(() => loadCustomers())
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [dialog, setDialog] = useState<OrderDialog>(null)
  const [deleteError, setDeleteError] = useState('')
  const [feedback, setFeedback] = useState('')
  const rows = filterOrders(state.orders, query, status)
  const canAdd = Boolean(customers.customers.length && products.length)

  function commit(orders: Order[], message: string) {
    try {
      saveOrders(orders)
    } catch {
      return 'Order changes could not be saved. Check browser storage and try again.'
    }
    setState({ orders, error: '' })
    setDialog(null)
    setFeedback(message)
    return ''
  }

  function save(fields: OrderFields, existing?: Order) {
    const validated = validateOrder(fields, customers.customers, products, existing)
    if (!validated.order) return { errors: validated.errors }
    const id = existing?.id ?? crypto.randomUUID()
    const updated: Order = {
      ...validated.order, id,
      number: existing?.number ?? `ORD-${id.slice(0, 13).toUpperCase()}`,
      placedAt: existing?.placedAt ?? Date.now(),
    }
    const orders = existing
      ? state.orders.map((order) => order.id === existing.id ? updated : order)
      : [updated, ...state.orders]
    return { message: commit(orders, `${updated.number} ${existing ? 'updated' : 'added'}.`) }
  }

  function confirmDelete(order: Order) {
    setDeleteError(commit(state.orders.filter(({ id }) => id !== order.id), `${order.number} deleted.`))
  }

  return (
    <>
      <div className="page-heading">
        <div><h1>Orders</h1><p>Track demo customer orders and their fulfillment status.</p></div>
        <button className="button primary add-button" type="button" disabled={!canAdd}
          onClick={() => setDialog({ type: 'form' })}><Plus size={18} aria-hidden="true" /> Add order</button>
      </div>
      {!canAdd && <p className="form-notice" role="status">Add at least one customer and one product to create an order.</p>}
      {(state.error || customers.error) && <p className="form-notice" role="alert">{state.error || customers.error}</p>}
      <section className="panel orders-panel" aria-labelledby="orders-title">
        <div className="orders-toolbar">
          <div className="products-heading">
            <h2 id="orders-title">Order history</h2>
            <span className="count-badge" role="status" aria-label={`${rows.length} matching orders`}>{rows.length.toLocaleString('en-IN')}</span>
          </div>
          <div className="filter-select">
            <select aria-label="Filter by order status" value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | '')}>
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((value) => <option key={value}>{value}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
        <OrderTable rows={rows} filtered={Boolean(query.trim() || status)}
          onClear={() => { onClearSearch(); setStatus('') }}
          onEdit={(order) => setDialog({ type: 'form', order })}
          onDelete={(order) => {
            setDeleteError('')
            setDialog({ type: 'delete', order })
          }} />
      </section>
      <div className="sr-only" role="status">{feedback}</div>
      {dialog?.type === 'form' && <OrderForm order={dialog.order} customers={customers.customers} products={products}
        onSave={(fields) => save(fields, dialog.order)} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && <Modal title="Delete order?" onClose={() => setDialog(null)}>
        <div className="delete-content">
          <p>Delete <strong>{dialog.order.number}</strong> from order history?</p>
          {deleteError && <p className="form-notice" role="alert">{deleteError}</p>}
          <div className="modal-actions">
            <button className="button secondary" type="button" data-initial-focus onClick={() => setDialog(null)}>Cancel</button>
            <button className="button danger" type="button" onClick={() => confirmDelete(dialog.order)}>Delete order</button>
          </div>
        </div>
      </Modal>}
    </>
  )
}
