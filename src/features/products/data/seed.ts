import type { Category, Product } from '../model/catalog.ts'

const items: [string, string, Category, number, number, string?][] = [
  ['Wireless Headphones', 'ELE-1001', 'Electronics', 4999, 85, 'headphones'],
  ['Smart Watch Pro', 'ELE-1002', 'Electronics', 7999, 24, 'watch'],
  ['Running Shoes', 'FAS-2001', 'Fashion', 2499, 0, 'shoes'],
  ['Laptop Backpack', 'FAS-2002', 'Fashion', 1899, 120, 'backpack'],
  ['LED Table Lamp', 'HOM-3001', 'Home & Living', 1299, 56, 'lamp'],
  ['Compact Digital Camera', 'ELE-1003', 'Electronics', 11999, 18, 'camera'],
  ['Ceramic Studio Vase', 'HOM-3002', 'Home & Living', 899, 42, 'vase'],
  ['Studio Yoga Mat', 'SPO-5001', 'Sports', 1099, 64, 'mat'],
  ['Daily Face Serum', 'BEA-4001', 'Beauty & Health', 649, 38, 'skincare'],
  ['Wireless Mouse', 'ELE-1004', 'Electronics', 1199, 75, 'mouse'],
  ['Stoneware Mug', 'HOM-3003', 'Home & Living', 449, 30, 'mug'],
  ['Insulated Bottle', 'SPO-5002', 'Sports', 999, 48, 'bottle'],
  ['Portable Speaker', 'ELE-1005', 'Electronics', 2999, 0, 'speaker'],
  ['Everyday Cap', 'FAS-2003', 'Fashion', 699, 25, 'cap'],
  ['Court Basketball', 'SPO-5003', 'Sports', 1399, 41, 'basketball'],
  ['Linen Hand Towel', 'HOM-3004', 'Home & Living', 599, 52, 'towel'],
  ['Noise Cancelling Headphones', 'ELE-1006', 'Electronics', 8499, 34, 'headphones'],
  ['Everyday Smart Watch', 'ELE-1007', 'Electronics', 5499, 8, 'watch'],
  ['City Daypack', 'FAS-2004', 'Fashion', 1699, 46, 'backpack'],
  ['Night Repair Serum', 'BEA-4002', 'Beauty & Health', 899, 61, 'skincare'],
  ['Ceramic Planter', 'HOM-3005', 'Home & Living', 799, 0],
  ['Training Towel', 'SPO-5004', 'Sports', 499, 36, 'towel'],
  ['Pocket Notebook', 'OTH-6001', 'Others', 299, 3],
  ['Desk Organizer', 'OTH-6002', 'Others', 749, 54],
]

export const seedProducts: Product[] = items.map(([name, sku, category, rupees, quantity, image], index) => ({
  id: sku,
  name,
  sku,
  category,
  pricePaise: rupees * 100,
  quantity,
  imagePath: image ? `/images/products/${image}.jpg` : undefined,
  createdAt: Date.UTC(2025, 6, 30 - index),
}))
