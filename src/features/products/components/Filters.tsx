import { ArrowDownUp, ChevronDown, Search } from 'lucide-react'
import { CATEGORIES, STOCK_STATUSES, type CatalogFilters } from '../model/catalog'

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

export function Filters({ filters, onChange }: {
  filters: CatalogFilters
  onChange: (change: Partial<CatalogFilters>) => void
}) {
  return (
    <div className="table-filters">
      <SearchField value={filters.query} onChange={(query) => onChange({ query })} label="Search product table" placeholder="Search products…" />
      <div className="filter-select">
        <select aria-label="Filter by category" value={filters.category}
          onChange={(event) => onChange({ category: event.target.value as CatalogFilters['category'] })}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
      <div className="filter-select">
        <select aria-label="Filter by stock status" value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as CatalogFilters['status'] })}>
          <option value="">All statuses</option>
          {STOCK_STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
      <div className="filter-select sort-select">
        <ArrowDownUp size={14} aria-hidden="true" className="sort-icon" />
        <select aria-label="Sort products" value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as CatalogFilters['sort'] })}>
          <option value="newest">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="price">Price low to high</option>
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
    </div>
  )
}
