# Stockroom

Stockroom is an e-commerce administration dashboard for managing products, inventory, and demo customers and orders. The demo starts with 24 products, 5 fictional customers, and 5 example orders and supports dark and light modes.

## Run locally

Use Node.js 22.18 or later.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to create the production bundle in `dist/` and `npm run preview` to preview it.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The lint command uses TypeScript's unused-local and unused-parameter checks. Tests cover catalog rules, customer and order validation, search, and demo storage.

## Data and project layout

- Overview shows recent orders, order status counts, and inventory health. Order value includes product discounts and excludes cancelled orders.
- Products, customers, orders, and the theme choice are stored in local storage for the current browser and site origin. To reset them, remove `stockroom.catalog.v1`, `stockroom.customers.v1`, `stockroom.orders.v1`, and `stockroom.theme` from the site's storage and reload.
- The Customers section supports adding, editing, and deleting fictional business records with a demo address, payment terms, and an INR credit limit. Use fictional details when entering records.
- Customers receive sequential IDs starting at `CUST-1001`. Orders use those IDs and display them alongside customer names. Existing records with a matching customer are linked to the generated ID when loaded.
- Orders use catalog products and demo customers. Each order keeps its original customer name and unit prices for historical reference. This workspace tracks demo fulfillment status. Inventory counts, payment processing, and shipments are managed separately.
- The stock threshold is configured by `LOW_STOCK_THRESHOLD` in the catalog model. It defaults to 25 units. Zero is out of stock, 1–25 is low stock, and 26 or more is in stock.
- Product thumbnails live in `public/images/products/`. The optional image field accepts paths in that directory.
- `src/app/` contains the application shell, `src/features/` contains product, dashboard, customer, and order modules, and `src/shared/` contains shared UI and theme styles.
