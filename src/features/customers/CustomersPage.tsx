import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Modal } from '../../shared/components/Modal'
import { CustomerForm } from './components/CustomerForm'
import { CustomerTable } from './components/CustomerTable'
import { addCustomer, loadCustomers, saveCustomers, type CustomerDirectory } from './data/storage'
import { filterCustomers, validateCustomer, type Customer, type CustomerFields } from './model/customers'
import './customers.css'

type CustomerDialog = { type: 'form'; customer?: Customer } | { type: 'delete'; customer: Customer } | null

export function CustomersPage({ query, onClearSearch }: { query: string; onClearSearch: () => void }) {
  const [state, setState] = useState(() => loadCustomers())
  const [dialog, setDialog] = useState<CustomerDialog>(null)
  const [deleteError, setDeleteError] = useState('')
  const [feedback, setFeedback] = useState('')
  const rows = filterCustomers(state.customers, query)

  function commit(update: (directory: CustomerDirectory) => CustomerDirectory, message: string) {
    try {
      const directory = update(loadCustomers())
      saveCustomers(directory)
      setState({ ...directory, error: '' })
    } catch {
      return 'Customer changes could not be saved. Check browser storage and try again.'
    }
    setFeedback(message)
    setDialog(null)
    return ''
  }

  function save(fields: CustomerFields, existing?: Customer) {
    const result = validateCustomer(fields)
    if (!result.customer) return { errors: result.errors }
    const data = result.customer
    const message = commit((directory) => existing ? {
      ...directory,
      customers: directory.customers.map((customer) => customer.id === existing.id ? { ...data, id: existing.id } : customer),
    } : addCustomer(directory, data), `${data.name} ${existing ? 'updated' : 'added'}.`)
    return { message }
  }

  function confirmDelete(customer: Customer) {
    setDeleteError(commit((directory) => ({
      ...directory, customers: directory.customers.filter((item) => item.id !== customer.id),
    }), `${customer.name} deleted.`))
  }

  return (
    <>
      <div className="page-heading">
        <div><h1>Customers</h1><p>Manage fictional customer records, payment terms, and credit limits.</p></div>
        <button className="button primary add-button" type="button" onClick={() => setDialog({ type: 'form' })}>
          <Plus size={18} aria-hidden="true" /> Add customer
        </button>
      </div>
      {state.error && <p className="form-notice" role="alert">{state.error}</p>}
      <section className="panel customers-panel" aria-labelledby="customers-title">
        <div className="products-heading customers-toolbar">
          <h2 id="customers-title">Customer directory</h2>
          <span className="count-badge" role="status" aria-label={`${rows.length} matching customers`}>
            {rows.length.toLocaleString('en-IN')}
          </span>
        </div>
        <CustomerTable rows={rows} searching={Boolean(query.trim())} onClearSearch={onClearSearch}
          onEdit={(customer) => setDialog({ type: 'form', customer })}
          onDelete={(customer) => {
            setDeleteError('')
            setDialog({ type: 'delete', customer })
          }} />
      </section>
      <div className="sr-only" role="status">{feedback}</div>
      {dialog?.type === 'form' && <CustomerForm customer={dialog.customer}
        onSave={(fields) => save(fields, dialog.customer)} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && <Modal title="Delete customer?" onClose={() => setDialog(null)}>
        <div className="delete-content">
          <p>Delete <strong>{dialog.customer.name}</strong> from the customer directory?</p>
          {deleteError && <p className="form-notice" role="alert">{deleteError}</p>}
          <div className="modal-actions">
            <button className="button secondary" type="button" data-initial-focus onClick={() => setDialog(null)}>Cancel</button>
            <button className="button danger" type="button" onClick={() => confirmDelete(dialog.customer)}>Delete customer</button>
          </div>
        </div>
      </Modal>}
    </>
  )
}
