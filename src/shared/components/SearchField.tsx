import { Search } from 'lucide-react'

export function SearchField({ value, onChange, label, placeholder }: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
}) {
  return <div className="search-field">
    <Search size={17} aria-hidden="true" />
    <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
  </div>
}
