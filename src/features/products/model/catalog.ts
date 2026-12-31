export const CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Beauty & Health', 'Sports', 'Others'] as const
export const STOCK_STATUSES = ['In Stock', 'Low Stock', 'Out of Stock'] as const
export const LOW_STOCK_THRESHOLD = 25
export const PAGE_SIZE = 10

export type Category = typeof CATEGORIES[number]
export type StockStatus = typeof STOCK_STATUSES[number]
export type SortOrder = 'newest' | 'name' | 'price'

export interface Product {
  id: string
  name: string
  sku: string
  category: Category
  pricePaise: number
  quantity: number
  imagePath?: string
  createdAt: number
}

export interface ProductFormFields {
  name: string
  sku: string
  category: string
  price: string
  quantity: string
  imagePath: string
}

export interface CatalogFilters {
  query: string
  category: Category | ''
  status: StockStatus | ''
  sort: SortOrder
}

export const DEFAULT_FILTERS: CatalogFilters = { query: '', category: '', status: '', sort: 'newest' }

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})
const productNames = new Intl.Collator('en-IN', { sensitivity: 'base' })

export function formatPrice(paise: number) {
  return inr.format(paise / 100)
}

export function stockStatus(quantity: number, threshold = LOW_STOCK_THRESHOLD): StockStatus {
  if (quantity === 0) return 'Out of Stock'
  return quantity <= threshold ? 'Low Stock' : 'In Stock'
}

export function normalizeSku(sku: string) {
  return sku.trim().toUpperCase()
}

export function summarizeCatalog(products: Product[]) {
  const stocks: Record<StockStatus, number> = { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0 }
  const categories: Record<Category, number> = {
    Electronics: 0, Fashion: 0, 'Home & Living': 0, 'Beauty & Health': 0, Sports: 0, Others: 0,
  }
  for (const product of products) {
    stocks[stockStatus(product.quantity)] += 1
    categories[product.category] += 1
  }
  return { total: products.length, stocks, categories }
}

export function filterCatalog(products: Product[], { query, category, status, sort }: CatalogFilters) {
  const search = query.trim().toLowerCase()
  return products.filter((product) => (
    (!search || [product.name, product.sku, product.category].some((value) => value.toLowerCase().includes(search)))
    && (!category || product.category === category)
    && (!status || stockStatus(product.quantity) === status)
  )).sort((a, b) => {
    const newestFirst = b.createdAt - a.createdAt || a.id.localeCompare(b.id)
    if (sort === 'name') return productNames.compare(a.name, b.name) || newestFirst
    if (sort === 'price') return a.pricePaise - b.pricePaise || newestFirst
    return newestFirst
  })
}

export function paginate(products: Product[], requestedPage: number) {
  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const page = Math.max(1, Math.min(requestedPage, pageCount))
  const offset = (page - 1) * PAGE_SIZE
  const rows = products.slice(offset, offset + PAGE_SIZE)
  return { rows, page, pageCount, first: rows.length ? offset + 1 : 0, last: offset + rows.length }
}

export function productFormFields(product?: Product): ProductFormFields {
  return {
    name: product?.name ?? '', sku: product?.sku ?? '', category: product?.category ?? '',
    price: product ? (product.pricePaise / 100).toFixed(2) : '',
    quantity: product ? String(product.quantity) : '', imagePath: product?.imagePath ?? '',
  }
}

export type FormErrors = Partial<Record<keyof ProductFormFields, string>>

export function validateProduct(fields: ProductFormFields, products: Product[], currentId?: string) {
  const errors: FormErrors = {}
  const name = fields.name.trim()
  const sku = normalizeSku(fields.sku)
  const category = CATEGORIES.find((value) => value === fields.category)
  const imagePath = fields.imagePath.trim()
  const priceParts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(fields.price.trim())
  const pricePaise = priceParts ? Number(priceParts[1]) * 100 + Number((priceParts[2] ?? '').padEnd(2, '0')) : NaN
  const quantityInput = fields.quantity.trim()
  const quantity = /^\d+$/.test(quantityInput) ? Number(quantityInput) : NaN
  if (!name) errors.name = 'Enter a product name.'
  if (!sku) errors.sku = 'Enter an SKU.'
  else if (products.some((product) => product.id !== currentId && normalizeSku(product.sku) === sku)) {
    errors.sku = 'This SKU is already in use.'
  }
  if (!category) errors.category = 'Choose a category.'
  if (!Number.isSafeInteger(pricePaise)) errors.price = 'Enter a nonnegative price with up to two decimal places.'
  if (!Number.isSafeInteger(quantity)) errors.quantity = 'Enter a nonnegative whole number.'
  if (imagePath && !/^\/images\/products\/[a-z\d_-]+\.(?:jpe?g|png|webp|avif)$/i.test(imagePath)) {
    errors.imagePath = 'Enter a local path such as /images/products/lamp.jpg.'
  }
  if (!category || Object.keys(errors).length) return { errors, product: null }
  return { errors, product: { name, sku, category, pricePaise, quantity, imagePath: imagePath || undefined } }
}
