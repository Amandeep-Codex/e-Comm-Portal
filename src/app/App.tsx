import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { CustomersPage } from '../features/customers/CustomersPage'
import { InventoryOverview } from '../features/dashboard/components/InventoryOverview'
import { OverviewPage } from '../features/dashboard/OverviewPage'
import { OrdersPage } from '../features/orders/OrdersPage'
import { Filters } from '../features/products/components/Filters'
import { ProductForm } from '../features/products/components/ProductForm'
import { Pagination, ProductTable } from '../features/products/components/ProductTable'
import { loadCatalog, saveCatalog } from '../features/products/data/storage'
import {
  DEFAULT_FILTERS, filterCatalog, paginate, validateProduct,
  type CatalogFilters, type Product, type ProductFormFields,
} from '../features/products/model/catalog'
import { Modal } from '../shared/components/Modal'
import { Shell, type WorkspaceSection } from './Shell'

type Dialog = { type: 'form'; product?: Product } | { type: 'delete'; product: Product } | null

function getSection(): WorkspaceSection {
  if (window.location.hash === '#overview') return 'overview'
  if (window.location.hash === '#customers') return 'customers'
  if (window.location.hash === '#orders') return 'orders'
  return 'products'
}

const sectionTitles: Record<WorkspaceSection, string> = { overview: 'Overview', customers: 'Customers', orders: 'Orders', products: 'Products' }

export function App() {
  const [section, setSection] = useState(getSection)
  const [customerQuery, setCustomerQuery] = useState('')
  const [orderQuery, setOrderQuery] = useState('')
  const [initial] = useState(loadCatalog)
  const [products, setProducts] = useState(initial.products)
  const [catalogError, setCatalogError] = useState(initial.error)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [selection, setSelection] = useState(() => new Set<string>())
  const [dialog, setDialog] = useState<Dialog>(null)
  const [deleteError, setDeleteError] = useState('')
  const [feedback, setFeedback] = useState('')
  const filtered = filterCatalog(products, filters)
  const paginated = paginate(filtered, page)

  useEffect(() => {
    function updateSection() {
      setSection(getSection())
      setDialog(null)
    }
    window.addEventListener('hashchange', updateSection)
    return () => window.removeEventListener('hashchange', updateSection)
  }, [])

  useEffect(() => {
    document.title = `${sectionTitles[section]} | Stockroom`
    window.scrollTo(0, 0)
  }, [section])

  function changeFilters(change: Partial<CatalogFilters>) {
    setFilters((current) => ({ ...current, ...change }))
    setPage(1)
    setSelection(new Set())
  }

  function toggleRow(id: string) {
    setSelection((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function togglePage(ids: string[], checked: boolean) {
    setSelection((current) => {
      const next = new Set(current)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function commit(next: Product[], message: string) {
    try {
      saveCatalog(next)
    } catch {
      return 'The catalog could not be saved. Check browser storage and try again.'
    }
    setProducts(next)
    setPage(paginate(filterCatalog(next, filters), paginated.page).page)
    setCatalogError('')
    setFeedback(message)
    setDialog(null)
    return ''
  }

  function saveProduct(fields: ProductFormFields, product?: Product) {
    const validated = validateProduct(fields, products, product?.id)
    if (!validated.product) return { errors: validated.errors }

    const updated: Product = {
      ...validated.product,
      id: product?.id ?? window.crypto.randomUUID(),
      createdAt: product?.createdAt ?? Date.now(),
    }
    const next = product ? products.map((item) => item.id === product.id ? updated : item) : [updated, ...products]
    const message = commit(next, `${updated.name} ${product ? 'updated' : 'added'}.`)
    return { message }
  }

  function deleteProduct(product: Product) {
    const message = commit(products.filter((item) => item.id !== product.id), `${product.name} deleted.`)
    setDeleteError(message)
    if (!message && selection.has(product.id)) toggleRow(product.id)
  }

  if (section === 'overview') {
    return <Shell section={section}><OverviewPage products={products} catalogError={catalogError} /></Shell>
  }

  if (section === 'orders') {
    return <Shell section={section} query={orderQuery} onSearch={setOrderQuery}>
      <OrdersPage products={products} query={orderQuery} onClearSearch={() => setOrderQuery('')} />
    </Shell>
  }

  if (section === 'customers') {
    return <Shell section={section} query={customerQuery} onSearch={setCustomerQuery}>
      <CustomersPage query={customerQuery} onClearSearch={() => setCustomerQuery('')} />
    </Shell>
  }

  return (
    <Shell section={section} query={filters.query} onSearch={(query) => changeFilters({ query })}>
      <div className="page-heading">
        <div><h1>Products dashboard</h1><p>Manage your product catalog and monitor stock levels.</p></div>
        <button className="button primary add-button" type="button" onClick={() => setDialog({ type: 'form' })}>
          <Plus size={18} aria-hidden="true" /> Add product
        </button>
      </div>
      {catalogError && <p className="form-notice" role="alert">{catalogError}</p>}
      <InventoryOverview products={products} activeStatus={filters.status}
        onToggleStatus={(status) => changeFilters({ status: filters.status === status ? '' : status })}
        onClearStatus={() => changeFilters({ status: '' })} />
      <section id="products-list" className="panel products-panel" aria-labelledby="products-title">
        <div className="products-toolbar">
          <div className="products-heading">
            <h2 id="products-title">Products</h2>
            <span className="count-badge" aria-label={`${filtered.length} matching products`}>{filtered.length.toLocaleString('en-IN')}</span>
            {selection.size > 0 && <span className="selection-label" role="status">{selection.size} selected</span>}
          </div>
          <Filters filters={filters} onChange={changeFilters} />
        </div>
        <ProductTable rows={paginated.rows} selection={selection} onToggleRow={toggleRow} onTogglePage={togglePage}
          onEdit={(product) => setDialog({ type: 'form', product })} onDelete={(product) => {
            setDeleteError('')
            setDialog({ type: 'delete', product })
          }}
          onClear={() => changeFilters(DEFAULT_FILTERS)} filtered={Boolean(filters.query.trim() || filters.category || filters.status)} />
        <Pagination {...paginated} total={filtered.length} onPageChange={setPage} />
      </section>
      <div className="sr-only" role="status">{feedback}</div>
      {dialog?.type === 'form' && <ProductForm product={dialog.product} onSave={saveProduct} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && <Modal title="Delete product?" onClose={() => setDialog(null)}>
        <div className="delete-content">
          <p>Delete <strong>{dialog.product.name}</strong> from your catalog?</p>
          {deleteError && <p className="form-notice" role="alert">{deleteError}</p>}
          <div className="modal-actions">
            <button className="button secondary" type="button" data-initial-focus onClick={() => setDialog(null)}>Cancel</button>
            <button className="button danger" type="button" onClick={() => deleteProduct(dialog.product)}>Delete product</button>
          </div>
        </div>
      </Modal>}
    </Shell>
  )
}
