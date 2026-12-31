import { useId, useState, type FormEvent } from 'react'
import { Modal } from '../../../shared/components/Modal'
import {
  ADDRESS_LIMIT, NAME_LIMIT, PAYMENT_TERMS, customerFormFields,
  type Customer, type CustomerErrors, type CustomerFields,
} from '../model/customers'

interface CustomerFormProps {
  customer?: Customer
  onSave: (fields: CustomerFields) => { errors?: CustomerErrors; message?: string }
  onClose: () => void
}

export function CustomerForm({ customer, onSave, onClose }: CustomerFormProps) {
  const [fields, setFields] = useState(() => customerFormFields(customer))
  const [errors, setErrors] = useState<CustomerErrors>({})
  const [message, setMessage] = useState('')
  const formId = useId()

  function update(field: keyof CustomerFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = onSave(fields)
    setErrors(result.errors ?? {})
    setMessage(result.message ?? '')
    const firstError = Object.keys(result.errors ?? {})[0]
    if (firstError) event.currentTarget.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus()
  }

  function fieldProps(field: keyof CustomerFields) {
    return {
      name: field,
      value: fields[field],
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? `${formId}-${field}-error` : undefined,
    }
  }

  function fieldError(field: keyof CustomerFields) {
    if (!errors[field]) return null
    return <span className="field-error" id={`${formId}-${field}-error`} role="alert">{errors[field]}</span>
  }

  return (
    <Modal title={customer ? 'Edit customer' : 'Add customer'} onClose={onClose}>
      <form className="product-form" noValidate onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field span-two">
            Customer name
            <input {...fieldProps('name')} maxLength={NAME_LIMIT} required data-initial-focus
              onChange={(event) => update('name', event.target.value)} />
            {fieldError('name')}
          </label>
          <label className="form-field span-two">
            Demo address
            <textarea {...fieldProps('address')} rows={3} maxLength={ADDRESS_LIMIT} required
              onChange={(event) => update('address', event.target.value)} />
            {fieldError('address')}
          </label>
          <label className="form-field">
            Payment terms
            <select {...fieldProps('paymentTerm')} required onChange={(event) => update('paymentTerm', event.target.value)}>
              {PAYMENT_TERMS.map((term) => <option key={term}>{term}</option>)}
            </select>
            {fieldError('paymentTerm')}
          </label>
          <label className="form-field">
            Credit limit (₹)
            <input {...fieldProps('creditLimit')} required inputMode="decimal"
              onChange={(event) => update('creditLimit', event.target.value)} />
            {fieldError('creditLimit')}
          </label>
        </div>
        {message && <p className="form-notice" role="alert">{message}</p>}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary">{customer ? 'Save changes' : 'Add customer'}</button>
        </div>
      </form>
    </Modal>
  )
}
