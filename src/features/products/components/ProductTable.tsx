import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImageOff, PackageSearch, Pencil, Trash2 } from 'lucide-react'
import { formatPrice, stockStatus, type Product, type StockStatus } from '../model/catalog'

const statusClasses: Record<StockStatus, string> = {
  'In Stock': 'available', 'Low Stock': 'low', 'Out of Stock': 'unavailable',
}

function ProductImage({ path }: { path?: string }) {
  const [failed, setFailed] = useState(false)
  return <div className="product-image">
    {path && !failed ? <img src={path} alt="" onError={() => setFailed(true)} /> : <ImageOff size={16} aria-hidden="true" />}
  </div>
}

export function ProductTable({ rows, selection, onToggleRow, onTogglePage, onEdit, onDelete, onClear, filtered }: {
  rows: Product[]
  selection: Set<string>
  onToggleRow: (id: string) => void
  onTogglePage: (ids: string[], checked: boolean) => void
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onClear: () => void
  filtered: boolean
}) {
  const selectPage = useRef<HTMLInputElement>(null)
  const selectedOnPage = rows.filter((product) => selection.has(product.id)).length
  const allSelected = rows.length > 0 && selectedOnPage === rows.length

  useLayoutEffect(() => {
    if (selectPage.current) selectPage.current.indeterminate = selectedOnPage > 0 && !allSelected
  }, [selectedOnPage, allSelected])

  if (!rows.length) {
    return (
      <div className="empty-state">
        <PackageSearch size={30} aria-hidden="true" />
        <h3>{filtered ? 'No matching products' : 'No products yet'}</h3>
        <p>{filtered ? 'Try a different search or clear your filters.' : 'Use Add product to start your catalog.'}</p>
        {filtered && <button className="button secondary" onClick={onClear}>Clear filters</button>}
      </div>
    )
  }

  return (
    <div className="table-scroll" role="region" aria-label="Product table" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col" className="check-cell">
              <input ref={selectPage} type="checkbox" aria-label="Select all products on this page" checked={allSelected}
                onChange={(event) => onTogglePage(rows.map((product) => product.id), event.target.checked)} />
            </th>
            <th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th>
            <th scope="col">Stock</th><th scope="col">Status</th><th scope="col" className="action-cell">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((product) => {
            const status = stockStatus(product.quantity)
            return (
              <tr key={product.id} className={selection.has(product.id) ? 'selected-row' : undefined}>
                <td className="check-cell">
                  <input type="checkbox" aria-label={`Select ${product.name}`} checked={selection.has(product.id)}
                    onChange={() => onToggleRow(product.id)} />
                </td>
                <th scope="row">
                  <div className="product-cell">
                    <ProductImage key={product.imagePath} path={product.imagePath} />
                    <div><span className="product-name">{product.name}</span><span className="product-sku">{product.sku}</span></div>
                  </div>
                </th>
                <td><span className="category-tag">{product.category}</span></td>
                <td className="numeric price-cell">{formatPrice(product.pricePaise)}</td>
                <td className="numeric">{product.quantity.toLocaleString('en-IN')}</td>
                <td><span className={`stock-badge ${statusClasses[status]}`}>{status}</span></td>
                <td className="action-cell">
                  <div className="row-actions">
                    <button className="icon-button row-button" type="button" aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)}><Pencil size={15} /></button>
                    <button className="icon-button row-button delete-button" type="button" aria-label={`Delete ${product.name}`} onClick={() => onDelete(product)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ first, last, total, page, pageCount, onPageChange }: {
  first: number
  last: number
  total: number
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}) {
  const start = Math.max(1, Math.min(page - 1, pageCount - 2))
  const pages = Array.from({ length: Math.min(pageCount, 3) }, (_, index) => start + index)
  return <div className="table-footer">
    <span aria-live="polite">{total ? `Showing ${first}–${last} of ${total} products` : '0 products'}</span>
    {pageCount > 1 && <nav className="pagination" aria-label="Product pages">
      <button className="icon-button" aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={17} /></button>
      {pages.map((number) => <button key={number} className="icon-button" aria-label={`Page ${number}`}
        aria-current={number === page ? 'page' : undefined} onClick={() => onPageChange(number)}>{number}</button>)}
      <button className="icon-button" aria-label="Next page" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}><ChevronRight size={17} /></button>
    </nav>}
  </div>
}
