# Stockroom

Stockroom is an e-commerce administration dashboard for managing products and monitoring inventory. The demo starts with 24 products and supports dark and light modes.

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

The lint command uses TypeScript's unused-local and unused-parameter checks. The catalog tests cover inventory status, summary counts, filtering and sorting, pagination, and input validation.

## Data and project layout

- Catalog changes and the theme choice are stored in local storage for the current browser and site origin. To reset the demo, remove `stockroom.catalog.v1` and `stockroom.theme` from the site's storage and reload.
- The stock threshold is configured by `LOW_STOCK_THRESHOLD` in the catalog model. It defaults to 25 units. Zero is out of stock, 1–25 is low stock, and 26 or more is in stock.
- Product thumbnails live in `public/images/products/`. The optional image field accepts paths in that directory.
- `src/app/` contains the application shell, `src/features/` contains product and dashboard modules, and `src/shared/` contains shared UI and theme styles.
