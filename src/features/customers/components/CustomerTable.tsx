import { Pencil, Trash2, Users } from 'lucide-react'
import { formatInr } from '../../../shared/money'
import type { Customer } from '../model/customers'

interface CustomerTableProps {
  rows: Customer[]
  searching: boolean
  onClearSearch: () => void
  onEdit: (customer: Customer) => void
  onDelete: (customer: Customer) => void
}

export function CustomerTable({ rows, searching, onClearSearch, onEdit, onDelete }: CustomerTableProps) {
  if (!rows.length) {
    return <div className="empty-state">
      <Users size={30} aria-hidden="true" />
      <h3>{searching ? 'No matching customers' : 'No customers yet'}</h3>
      {searching
        ? <button className="button secondary" onClick={onClearSearch}>Clear search</button>
        : <p>Use Add customer to create a demo record.</p>}
    </div>
  }

  return (
    <div className="table-scroll" role="region" aria-label="Customer table" tabIndex={0}>
      <table className="customers-table">
        <thead>
          <tr>
            <th scope="col">Customer ID</th><th scope="col">Customer</th><th scope="col">Demo address</th><th scope="col">Payment terms</th>
            <th scope="col">Credit limit</th><th scope="col" className="action-cell">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((customer) => (
            <tr key={customer.id}>
              <td className="numeric">{customer.id}</td>
              <th scope="row">{customer.name}</th>
              <td className="customer-address">{customer.address}</td>
              <td><span className="customer-term">{customer.paymentTerm}</span></td>
              <td className="numeric price-cell">{formatInr(customer.creditLimitPaise)}</td>
              <td className="action-cell">
                <div className="row-actions">
                  <button className="icon-button row-button" type="button" aria-label={`Edit ${customer.name}`}
                    onClick={() => onEdit(customer)}><Pencil size={15} aria-hidden="true" /></button>
                  <button className="icon-button row-button delete-button" type="button" aria-label={`Delete ${customer.name}`}
                    onClick={() => onDelete(customer)}><Trash2 size={16} aria-hidden="true" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
