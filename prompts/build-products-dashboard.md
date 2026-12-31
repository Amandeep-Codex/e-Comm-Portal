```text
<goal>
Build a working e-commerce product and inventory dashboard in this workspace. Start by reading AGENTS.md and inspecting the available files. Use the existing stack if there is one. For an empty workspace, use React, TypeScript, and Vite, with browser local storage for a runnable demo. Implement the dashboard, seed it with demo products, and document the commands to start and build it.
</goal>

<design>
The reference image is `WhatsApp Image 2026-12-30 at 20.53.22.jpeg` at the workspace root. Its central panel shows an e-commerce administration interface. Use it for feature and layout inspiration. Give the app its own visual identity with charcoal surfaces, teal accents, restrained borders, and an outline icon set. Focus on the dashboard panel within the screenshot.

On desktop, use a compact sidebar with Products selected, a header with catalog search, four stock summary cards, two charts, and a product table. On narrow screens, make navigation collapsible, stack the cards and charts as needed, and keep any horizontal scrolling inside the table region. Use realistic local product thumbnails with a fallback for missing images.
</design>

<features>
- Show Total Products, In Stock, Low Stock, and Out of Stock cards. Add a category breakdown chart and stock status chart with readable labels and counts. Use live catalog totals and show trends only when historical data is available.
- Include selection checkboxes, product image and name, SKU, category, price, stock quantity, status, and row actions in the table. Provide page selection with an indeterminate state and clear selection when filters change. Format prices in INR using Indian number grouping.
- Make header and table search share a query that matches product name, SKU, or category. Combine search with category and status filters, sorting, and pagination. Provide newest-first, name, and price sorting. Reset to page one when search, filters, or sorting change. Keep the page valid after a mutation. Show an empty state and a way to clear filters when nothing matches.
- Support adding and editing products in a labeled form, with inline errors for incomplete fields, invalid prices or quantities, and duplicate SKUs. Confirm deletion with the product name. Persist successful mutations across reloads and refresh the table and charts from the same catalog state.
- Use a configurable inclusive low-stock threshold with a demo default of 25 units. A quantity of zero means Out of Stock, a positive quantity at or below the threshold means Low Stock, and higher quantities mean In Stock.
- Seed examples such as wireless headphones, a smart watch, running shoes, a laptop backpack, and a table lamp. Include enough records to exercise paging and cover all three stock statuses. Treat the screenshot totals as illustrative.
- Keep this build focused on product and inventory management. Storefront, checkout, accounts, and the other admin sections are outside this milestone. If you show other destinations from the reference, clearly mark them as unavailable. Give every enabled control a working action.
-add dark and light color options.
</features>

<organization_and_verification>
Follow the directory layout in AGENTS.md. Keep app wiring, feature components, business rules, and data access in their respective folders. Store UI assets under public/images/products. Keep demo data local to this browser and document how it is stored.

Verify the build and run the project's available checks. In a browser, verify desktop and mobile layout, keyboard interaction, composed search and filters, paging, SKU validation, create and edit persistence after reload, and reflected counts after deletion. Include stock boundary checks at zero, the threshold, and one unit above it. Finish with a concise summary of the implementation, launch commands, and verification results.
</organization_and_verification>

Think before answering (take time to reason through this carefully).
```
