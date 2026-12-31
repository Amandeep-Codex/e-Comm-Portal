import { CATEGORIES, type Product } from '../model/catalog.ts'
import { seedProducts } from './seed.ts'

export const CATALOG_KEY = 'stockroom.catalog.v1'

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false
  const product = value as Product
  return typeof product.id === 'string' && typeof product.name === 'string'
    && typeof product.sku === 'string' && CATEGORIES.includes(product.category)
    && Number.isSafeInteger(product.pricePaise) && product.pricePaise >= 0
    && Number.isSafeInteger(product.quantity) && product.quantity >= 0
    && Number.isFinite(product.createdAt)
    && (product.imagePath === undefined || typeof product.imagePath === 'string')
}

export function loadCatalog(): { products: Product[]; error: string } {
  try {
    const stored = window.localStorage.getItem(CATALOG_KEY)
    if (stored === null) return { products: seedProducts, error: '' }
    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed) && parsed.every(isProduct)) return { products: parsed, error: '' }
  } catch {
    return { products: seedProducts, error: 'The saved catalog could not be loaded. Showing demo products.' }
  }
  return { products: seedProducts, error: 'The saved catalog is invalid. Showing demo products.' }
}

export function saveCatalog(products: Product[]) {
  window.localStorage.setItem(CATALOG_KEY, JSON.stringify(products))
}
