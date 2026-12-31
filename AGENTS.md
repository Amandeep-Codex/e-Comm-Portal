# Repository instructions

This workspace is for an e-commerce administration dashboard. The first feature is product and inventory management. The [build prompt](prompts/build-products-dashboard.md) defines its scope and acceptance checks.

## File organization

Keep this file at the repository root and reusable implementation prompts in `prompts/`. For the web app, use the following structure. Create folders as they gain files.

```text
src/
  app/                  App entry, navigation shell, and route wiring
  features/
    products/
      components/       Product table, filters, and product forms
      data/             Product persistence and demo seed data
      model/            Product types, validation, inventory rules, and selectors
    dashboard/
      components/       Summary cards and inventory charts
  shared/
    components/         UI primitives used by multiple features
    styles/             Global styles and theme tokens
public/
  images/
    products/           Product thumbnails served by the app
prompts/                 Reusable implementation prompts
```

Keep table, form, and chart presentation separate from catalog persistence and business rules. Keep feature-specific code with its feature. Extract shared code when multiple features need it. Follow established project conventions if an implementation already exists.

## Catalog behavior

- Use the catalog as the shared source for table rows, summary counts, and charts. Derive stock status from quantity through one inventory rule. Derive dashboard summaries from the full catalog and the table result count from the filtered catalog.
- Validate product data at the mutation boundary. Treat SKUs as unique after trimming and case normalization. Store INR prices as integer paise and quantities as nonnegative integers.
- Keep persistence behind the product data module. Use one write path for add, edit, and delete. Surface save failures and preserve editable form data so a user can retry.
- Use accessible controls, visible keyboard focus, meaningful chart labels, and text labels for statuses. Handle empty results, missing thumbnails, and narrow screens.

## Verification

Run the available lint, type-check, test, and build commands. When changes affect the browser experience, exercise the changed flows through their normal entry points. Document local startup commands and report any checks you could not run.
