# Custom Product Builder — Development Plan

Status: frontend direction revised to Next.js. This edit updates the plan only. It does not add or replace application code.

The repository already contains a Vite and React Router shell from the earlier version of this plan, plus the ASP.NET Core API project. That Vite shell is superseded. The next implementation pass replaces it with a Next.js App Router app. The C# API, EF Core InMemory provider, and JSON seed files stay.

The installed SDK is .NET 10 (`10.0.300`) and Node is 22. The API targets `net10.0`.

## 1. Project overview and MVP scope

Custom Product Builder is a small e-commerce demo. A shopper customizes one T-shirt, watches the preview and price update, adds the configuration to a cart, and places a mock order.

The product is a "Classic Cotton T-shirt" with:

- Four colors: White, Navy, Forest, Sand
- Four sizes: Small, Medium, Large, Extra Large
- Three preset artworks: Mountain Line, Sun Circle, Wave

The shopper can view the name, description, and base price; choose color, size, artwork, and quantity; see the preview and price change immediately; add the configuration to the cart; change quantities; remove lines; read the subtotal, a flat shipping amount, and the order total; submit the order; and see a confirmation.

There is no payment, account login, admin dashboard, or third-party store. Prices on the server are calculated from the catalog. The browser can show a live price, and the order endpoint calculates the total again.

The UI is a Next.js App Router application written in TypeScript. Server Components load the initial product, its options, and an order confirmation from the existing ASP.NET Core Web API. Client Components own the customization controls, the live preview, and the shopping cart. Redux Toolkit holds the cart. React hooks hold the in-progress color, size, artwork, and quantity.

Mock catalog data lives in JSON files and is loaded into an EF Core InMemory database at startup. Orders exist only in that in-memory database until the API process stops. Restarting the API clears orders and reloads the catalog from JSON. The InMemory provider does not write changes back to the JSON files.

A later persistent database would replace the provider registration in composition root. Controllers and services would keep using the same `DbContext`, LINQ queries, and DTOs. Next.js route handlers are not a substitute for the C# API, and this plan does not add a SQL database.

### MVP

- One product and the options above
- Live SVG preview (shirt color plus a preset artwork overlay)
- Client price preview from API price adjustments
- Server-side validation and price calculation on order submit
- Cart stored in Redux for the browser session
- Flat shipping of $5.00 when the subtotal is greater than zero, so the order total is a real calculation and not a copy of the subtotal
- Loading, empty, and error states
- Responsive layout and accessible controls
- A short automated test set on both sides

### Out of scope

- Authentication, payments, tax, coupons, inventory reservation, image upload, and a second product
- SQL Server, SQLite, PostgreSQL, or any other persisted database
- Writing orders back to the JSON seed files
- Replacing the ASP.NET Core API with Next.js route handlers

### Sample price

Base price is $28.00. Navy adds $2.00, Extra Large adds $3.00, and Wave adds $6.00. One Navy / Extra Large / Wave shirt is $39.00. Two of them make a $78.00 subtotal. Shipping is $5.00. The order total is $83.00. White, Small, and Mountain Line add $0.00, so that configuration stays at the base price.

## 2. User stories

1. As a shopper, I can open the builder and see the T-shirt name, description, base price, and a preview.
2. As a shopper, I can choose a color, size, and artwork and see the preview update immediately.
3. As a shopper, I can choose a quantity and see the unit price and line total update.
4. As a shopper, I can add the current configuration to the cart and see each selected option on the line.
5. As a shopper, I can add the same configuration again and have the quantities combine, up to a maximum of 10.
6. As a shopper, I can change a cart quantity or remove a line and see the totals update.
7. As a shopper, I can place the order and land on a confirmation that shows the lines, subtotal, shipping, and total calculated by the API.
8. As a shopper, I can see a clear message when the catalog fails to load or the order is rejected.

## 3. Application architecture

```mermaid
flowchart LR
  subgraph nextApp [NextJsAppRouter]
    ServerPages[ServerComponents]
    ClientUI[ClientComponents]
    LocalState[LocalBuilderState]
    StoreProvider[ClientStoreProvider]
    Redux[ReduxCartStore]
    ServerPages --> ClientUI
    ClientUI --> LocalState
    ClientUI --> StoreProvider
    StoreProvider --> Redux
  end

  subgraph api [ASPNETCoreWebAPI]
    Controllers[Controllers]
    Services[ProductOrderAndPricingServices]
    Controllers --> Services
  end

  subgraph data [Data]
    DbContext[EFCoreDbContext]
    InMemory[InMemoryDatabase]
    JsonFiles[JsonSeedFiles]
    Services --> DbContext
    DbContext --> InMemory
    JsonFiles -->|"seed once at startup"| InMemory
  end

  ServerPages -->|"server fetch of product and order"| Controllers
  Redux -->|"client POST of the order"| Controllers
```

Server Components call the ASP.NET Core API directly with `API_BASE_URL` (default `http://localhost:5080`). They pass the product, options, or confirmation down as props. They do not import the Redux store.

Client Components render the interactive builder, preview, and cart. Customization choices stay in `useState` inside `ProductBuilder`. The cart lives in Redux. Placing an order is a client `createAsyncThunk` that posts to `/api/orders`. A Next.js rewrite sends that browser request to the ASP.NET Core API, so the client does not hard-code the API host.

`StoreProvider` is a Client Component and follows the Redux Toolkit Next.js App Router guidance:

- `makeStore()` creates a new store. There is no module-level store singleton.
- `StoreProvider` keeps the store in a `useRef` and creates it only when the ref is empty. That gives each server request its own store and lets the browser reuse the same instance after hydration.
- The root layout renders `StoreProvider` around the app. Server Components remain parents of the provider. They do not read from it.
- Typed `useAppDispatch` and `useAppSelector` hooks live in a client module.

Controllers are thin. They translate HTTP into service calls and status codes. Services own validation, pricing, and LINQ. The `DbContext` is the only type that knows it is an InMemory database, aside from the startup registration.

Two small algorithms are worth being able to explain in an interview:

- **Price lookup.** Adjustments are indexed in a dictionary keyed by option type and option id. Unit price is base price plus the color adjustment, the size adjustment, and the design adjustment. A missing adjustment means $0.00. This is an O(1) lookup per option.
- **Cart merge.** A line key is `productId-colorId-sizeId-designId`. Adding a configuration looks for that key and increments quantity, or appends a new line. Identical shirts combine. A different color, size, or artwork is a separate line.

Monetary amounts use C# `decimal` on the server. JSON sends them as numbers. The UI formats them with `Intl.NumberFormat` in USD. The server rounds each line to two places with `MidpointRounding.AwayFromZero` before summing.

The live preview uses an inline SVG shirt filled with the selected hex color and one of three inline artwork SVGs. No image-processing library. The preview is a Client Component because it updates as the shopper changes options.

## 4. Component hierarchy

```mermaid
flowchart TD
  RootLayout --> StoreProvider
  StoreProvider --> AppShell
  AppShell --> Header
  AppShell --> PageSlot[Page]
  PageSlot --> ProductPage
  PageSlot --> CartPage
  PageSlot --> ConfirmationPage
  ProductPage --> ProductBuilder
  ProductBuilder --> ProductPreview
  ProductBuilder --> ColorSelector
  ProductBuilder --> SizeSelector
  ProductBuilder --> DesignSelector
  ProductBuilder --> QuantitySelector
  ProductBuilder --> PriceSummary
  ProductBuilder --> AddToCartButton
  CartPage --> ShoppingCart
  ShoppingCart --> CartItem
  ShoppingCart --> OrderSummary
  ConfirmationPage --> OrderConfirmation
```

`RootLayout` is a Server Component. It renders `StoreProvider` and `AppShell`. `StoreProvider` and `AppShell` are Client Components. `AppShell` holds the Fluent provider and the header. `Header` shows links to `/` and `/cart`, plus the item count from a cart selector. Next.js `Link` handles navigation. There is no React Router.

`ProductPage` (`app/page.tsx`) is a Server Component. It loads `GET /api/products/1` and `GET /api/products/1/options`, then renders `ProductBuilder` with that data. A failed fetch renders the route error UI with a retry action.

`ProductBuilder` is a Client Component. It owns the current color, size, design, and quantity. It passes data down through props and receives changes through callbacks.

| Component | Boundary | Receives | Reports upward |
| --- | --- | --- | --- |
| `ProductPreview` | client | color name, hex, artwork key, product name | nothing |
| `ColorSelector` | client | colors, selected id | `onSelect(colorId)` |
| `SizeSelector` | client | sizes, selected id | `onSelect(sizeId)` |
| `DesignSelector` | client | designs, selected id | `onSelect(designId)` |
| `QuantitySelector` | client | quantity, min, max | `onChange(quantity)` |
| `PriceSummary` | client | unit price, quantity, line total | nothing |
| `AddToCartButton` | client | disabled, pending label | `onAdd()` |

`ProductBuilder` handles `onAdd` by dispatching `addToCart` with the product id and the four selected values. It does not pass a price. The cart screen receives the same catalog props from its Server Component parent and joins those ids to names and amounts.

`CartPage` (`app/cart/page.tsx`) is a Server Component. It loads the product options so the client cart can price lines, then renders `ShoppingCart`. `ShoppingCart` reads cart items from Redux and combines them with the server-provided catalog. Each `CartItem` receives one priced line plus `onQuantityChange` and `onRemove`. `OrderSummary` receives subtotal, shipping, and total. The submit button dispatches `submitOrder`.

`ConfirmationPage` (`app/orders/[orderId]/page.tsx`) is a Server Component. It loads `GET /api/orders/{id}` and renders `OrderConfirmation`. A missing order renders the not-found state. Refreshing the page asks the API again while that process is still running.

Presentational client components do not import the store. `ProductBuilder`, `ShoppingCart`, and `Header` are the client containers that use hooks. Server pages fetch and pass props.

## 5. Local React state and Redux state

### Local state in `ProductBuilder`

- `selectedColorId`, `selectedSizeId`, `selectedDesignId`, `quantity`
- A short "Added to cart" acknowledgement

The server page passes the catalog in. On first render the builder selects White, Medium, Mountain Line, and quantity 1. Those defaults keep the preview and price filled in. Changing an option is a `useState` update. The preview and `PriceSummary` render from that state on the same pass, so they update immediately.

This state is local because it describes an in-progress configuration, not the shared cart. Leaving the page and coming back can reset it. That is acceptable for this demo.

### Redux

The store is created with `makeStore()` and held by `StoreProvider`. Cart state is client session state. It is not loaded from the ASP.NET Core API.

**`cart` slice**

- `items`: `{ key, productId, colorId, sizeId, designId, quantity }[]`
- Reducers: `addToCart`, `updateCartQuantity`, `removeFromCart`, `clearCart`
- `addToCart` merges on `key` and clamps quantity to `maxQuantity` from the catalog props (10)
- `updateCartQuantity` sets a line quantity and clamps it to 1 through 10
- `clearCart` runs from the `submitOrder.fulfilled` extra reducer
- Totals are not stored

**`order` slice**

- `status`, `error`
- Thunk `submitOrder` posts `{ items: [{ productId, colorId, sizeId, designId, quantity }] }` with no prices
- On success the client navigates to `/orders/{id}`
- The confirmation page does not read this slice. The Server Component loads the order from the API.

The catalog is not copied into Redux. Server Components already loaded it, and copying it into the store would make a second source of truth. Client components receive it as props.

### Selectors

- `selectCartItems` returns the raw lines
- `selectCartCount` sums quantities for the header
- Priced lines, subtotal, shipping, and total are derived in the client cart from `selectCartItems` plus the catalog props and the shared pricing helper
- Shipping is the flat rate from the options payload when the subtotal is greater than zero, and $0.00 when the cart is empty

Derived money stays out of the slice so it cannot drift from the line items.

### Shared pricing helper

`frontend/lib/pricing.ts` exports `unitPrice(basePrice, adjustments, selection)`. It uses the same rule as the C# pricing service: base plus three adjustments, missing adjustment is zero. The helper has no React imports. The order total the shopper is charged in this demo is still the total returned by `POST /api/orders`.

## 6. Backend architecture

One API project and one test project. No repository interface and no AutoMapper. Services return DTOs or a small result object. The controller decides the status code. Next.js does not expose these operations as route handlers.

### Projects

- `backend/CustomProductBuilder.Api` — ASP.NET Core controllers, EF Core, seed JSON
- `backend/CustomProductBuilder.Api.Tests` — xUnit tests for pricing and order validation

### Main types

**Entities**

- `Product`: `Id`, `Name`, `Description`, `BasePrice`
- `ProductColor`: `Id`, `ProductId`, `Name`, `Hex`, `SortOrder`
- `ProductSize`: `Id`, `ProductId`, `Name`, `Abbreviation`, `SortOrder`
- `ArtworkDesign`: `Id`, `ProductId`, `Name`, `ArtworkKey`, `SortOrder`
- `PriceAdjustment`: `Id`, `ProductId`, `OptionType` (`Color`, `Size`, or `Design`), `OptionId`, `Amount`
- `ShopSettings`: `Id`, `ShippingFlatRate`, `MaxQuantity` (one seeded row)
- `Order`: `Id`, `CreatedUtc`, `Subtotal`, `Shipping`, `Total`
- `OrderItem`: `Id`, `OrderId`, `ProductId`, `ColorId`, `SizeId`, `DesignId`, `ColorName`, `SizeName`, `DesignName`, `Quantity`, `UnitPrice`, `LineTotal`

`PriceAdjustment.OptionId` points at a color, size, or design depending on `OptionType`. It is not a foreign key to three tables. `OrderService` checks that the id exists on the matching set for that product. Order items store the display names and the calculated money amounts so a confirmation stays stable for the lifetime of that order.

Decimal properties get `HasPrecision(18, 2)` so a future relational provider has an explicit mapping. InMemory does not enforce that precision itself.

**Services**

- `IProductService` / `ProductService` — list, detail, and options via LINQ
- `IPricingService` / `PricingService` — dictionary lookup and line math. Pure enough to test without HTTP
- `IOrderService` / `OrderService` — validate selections, price each line, add shipping, save the order graphs

`OrderService` returns a result: either an `OrderDto` or a list of error strings. It does not throw for bad shopper input.

### Dependency injection

Registered in `Program.cs`:

- Controllers and Problem Details
- `AppDbContext` with `UseInMemoryDatabase("CustomProductBuilder")`
- Scoped product, pricing, and order services
- A CORS policy for `http://localhost:3000`
- The seeder, invoked once from a scope after the app is built

The database name and `UseInMemoryDatabase` stay in `Program.cs`. Moving to a persistent provider later means changing that registration and applying a migration. Services continue to depend on `AppDbContext`.

### Request pipeline

Invalid model binding and unhandled exceptions use Problem Details. Business validation uses `ValidationProblem` with the service error list. Successful create returns `201 Created` and a `Location` header of `/api/orders/{id}`.

## 7. API endpoint definitions

The API listens on HTTP `http://localhost:5080`. Next.js server fetches use that origin through `API_BASE_URL`. Browser calls use same-origin `/api` paths, and `next.config.ts` rewrites `/api/:path*` to `http://localhost:5080/api/:path*`.

### `GET /api/products`

Returns `200` and an array of product summaries: `id`, `name`, `description`, `basePrice`.

The MVP catalog has one row. The list endpoint is still there so the resource shape matches a normal product API.

### `GET /api/products/{id}`

Returns `200` and one product summary, or `404` if the id is missing.

### `GET /api/products/{id}/options`

Returns `200` with colors, sizes, designs, price adjustments, `shippingFlatRate`, and `maxQuantity`. Returns `404` if the product is missing.

Colors are ordered by `SortOrder`. Each color includes `id`, `name`, `hex`, and `sortOrder`. Sizes include `id`, `name`, `abbreviation`, and `sortOrder`. Designs include `id`, `name`, `artworkKey`, and `sortOrder`. Adjustments include `optionType`, `optionId`, and `amount`.

### `POST /api/orders`

Request body:

```json
{
  "items": [
    {
      "productId": 1,
      "colorId": 2,
      "sizeId": 4,
      "designId": 3,
      "quantity": 2
    }
  ]
}
```

The server ignores any extra price fields. For each line it checks:

- The product exists
- The color, size, and design exist and belong to that product
- The quantity is an integer from 1 through `maxQuantity`
- The request contains at least one line

Identical lines in one request merge the same way the cart does, then the merged quantity is checked against the maximum.

Success returns `201 Created` with the order:

```json
{
  "id": 1,
  "subtotal": 78.0,
  "shipping": 5.0,
  "total": 83.0,
  "items": [
    {
      "productId": 1,
      "productName": "Classic Cotton T-shirt",
      "colorName": "Navy",
      "sizeName": "Extra Large",
      "designName": "Wave",
      "quantity": 2,
      "unitPrice": 39.0,
      "lineTotal": 78.0
    }
  ]
}
```

Invalid input returns `400` with Problem Details and the error list. An unexpected failure returns `500` with Problem Details and no stack trace in the response body.

### `GET /api/orders/{id}`

Returns `200` and the same order shape, or `404` if that id is not in the running process. After a restart the id is gone. The confirmation page explains that.

## 8. JSON mock data and EF Core seeding

Seed files live in `backend/CustomProductBuilder.Api/SeedData/` and are copied to the output directory. `DbSeeder` reads them with `System.Text.Json` (`PropertyNameCaseInsensitive = true`), maps them to entities, and `SaveChanges`. Seeding runs only when the products set is empty, so tests that already inserted rows are left alone.

`products.json`

```json
[
  {
    "id": 1,
    "name": "Classic Cotton T-shirt",
    "description": "A soft cotton shirt with a preset artwork print on the chest.",
    "basePrice": 28.0
  }
]
```

`colors.json`

```json
[
  { "id": 1, "productId": 1, "name": "White", "hex": "#F4F1EA", "sortOrder": 1 },
  { "id": 2, "productId": 1, "name": "Navy", "hex": "#1B3A4B", "sortOrder": 2 },
  { "id": 3, "productId": 1, "name": "Forest", "hex": "#1F4D3A", "sortOrder": 3 },
  { "id": 4, "productId": 1, "name": "Sand", "hex": "#E4D5B7", "sortOrder": 4 }
]
```

`sizes.json`

```json
[
  { "id": 1, "productId": 1, "name": "Small", "abbreviation": "S", "sortOrder": 1 },
  { "id": 2, "productId": 1, "name": "Medium", "abbreviation": "M", "sortOrder": 2 },
  { "id": 3, "productId": 1, "name": "Large", "abbreviation": "L", "sortOrder": 3 },
  { "id": 4, "productId": 1, "name": "Extra Large", "abbreviation": "XL", "sortOrder": 4 }
]
```

`designs.json`

```json
[
  { "id": 1, "productId": 1, "name": "Mountain Line", "artworkKey": "mountain", "sortOrder": 1 },
  { "id": 2, "productId": 1, "name": "Sun Circle", "artworkKey": "sun", "sortOrder": 2 },
  { "id": 3, "productId": 1, "name": "Wave", "artworkKey": "wave", "sortOrder": 3 }
]
```

`pricing.json`

```json
{
  "shippingFlatRate": 5.0,
  "maxQuantity": 10,
  "adjustments": [
    { "id": 1, "productId": 1, "optionType": "Color", "optionId": 2, "amount": 2.0 },
    { "id": 2, "productId": 1, "optionType": "Color", "optionId": 3, "amount": 2.0 },
    { "id": 3, "productId": 1, "optionType": "Size", "optionId": 4, "amount": 3.0 },
    { "id": 4, "productId": 1, "optionType": "Design", "optionId": 2, "amount": 4.0 },
    { "id": 5, "productId": 1, "optionType": "Design", "optionId": 3, "amount": 6.0 }
  ]
}
```

Only non-zero adjustments are stored. White, Small, Medium, Large, and Mountain Line have no row and add $0.00.

C# seed DTOs match these fields. The seeder copies them onto entities and inserts one `ShopSettings` row from `shippingFlatRate` and `maxQuantity`. Orders are not seeded.

What the shopper should be able to say about this data:

- JSON is the authoring format
- EF Core is how the API queries it
- InMemory data lives until the process exits
- Saving an order does not update the JSON files
- The next startup loads the catalog again and starts with no orders

## 9. Recommended folder structure

```text
react-portfolio/
  PLAN.md
  README.md
  .gitignore
  frontend/
    package.json
    next.config.ts
    tsconfig.json
    app/
      layout.tsx
      page.tsx
      error.tsx
      StoreProvider.tsx
      cart/
        page.tsx
      orders/
        [orderId]/
          page.tsx
          not-found.tsx
    components/
      layout/
        AppShell.tsx
        Header.tsx
      product/
        ProductBuilder.tsx
        ProductPreview.tsx
        ColorSelector.tsx
        SizeSelector.tsx
        DesignSelector.tsx
        QuantitySelector.tsx
        PriceSummary.tsx
        AddToCartButton.tsx
      cart/
        ShoppingCart.tsx
        CartItem.tsx
        OrderSummary.tsx
      order/
        OrderConfirmation.tsx
    assets/
      ShirtPreview.tsx
    features/
      cart/
        cartSlice.ts
      order/
        orderSlice.ts
    lib/
      api.ts
      store.ts
      hooks.ts
      pricing.ts
      cartKey.ts
    types/
      catalog.ts
      cart.ts
      order.ts
    styles/
      global.css
    test/
      renderWithProviders.tsx
  backend/
    CustomProductBuilder.sln
    CustomProductBuilder.Api/
      Controllers/
        ProductsController.cs
        OrdersController.cs
      Data/
        AppDbContext.cs
        DbSeeder.cs
      Dtos/
      Models/
      Services/
        IPricingService.cs
        PricingService.cs
        IProductService.cs
        ProductService.cs
        IOrderService.cs
        OrderService.cs
      SeedData/
        products.json
        colors.json
        sizes.json
        designs.json
        pricing.json
      Program.cs
    CustomProductBuilder.Api.Tests/
      PricingServiceTests.cs
      OrderServiceTests.cs
```

`app/page.tsx`, `app/cart/page.tsx`, and `app/orders/[orderId]/page.tsx` are Server Components. `lib/api.ts` is the server fetch helper they call. It reads `API_BASE_URL`.

`StoreProvider.tsx`, `AppShell.tsx`, the product controls, the preview, and the cart are Client Components. They start with `'use client'`. `lib/store.ts` exports `makeStore`, `AppStore`, `RootState`, and `AppDispatch`. `lib/hooks.ts` exports the typed dispatch and selector hooks and is imported only from client modules.

`lib/pricing.ts` and `lib/cartKey.ts` are pure functions with no React imports.

The API project groups by role (controllers, data, DTOs, models, services, seed data). That is enough structure for a junior reviewer to follow. A second class library is unnecessary at this size.

When implementation resumes, the Vite files (`vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, and the React Router pages) are removed as part of creating this Next.js app. The two projects do not run side by side.

## 10. Development milestones

Build a working path from catalog to confirmation before polishing. Use semantic HTML while the screens are first built. The accessibility milestone is a dedicated pass, not the first time labels exist.

The ASP.NET Core project from the first setup commit stays. Phase 2 below is still the catalog and order API. The frontend phases replace the Vite shell.

### Phase 1 — Next.js app shell

- **Objective:** The Next.js app and the API both run, and a Server Component can show a placeholder product page.
- **Features:** Next.js App Router TypeScript app, Fluent provider in a client shell, routes for `/`, `/cart`, and `/orders/[orderId]`, `makeStore` plus `StoreProvider`, empty cart and order slices, API rewrite for `/api`, CORS for `http://localhost:3000`, `.gitignore` entries for `.next`.
- **Files:** `frontend` Next.js scaffold, `app/layout.tsx`, `app/StoreProvider.tsx`, `lib/store.ts`, `next.config.ts`, `Program.cs` CORS origin.
- **Skills:** App Router layout, Server and Client Component boundaries, request-safe Redux setup, dependency injection, frontend and backend communication.
- **Acceptance criteria:** `npm run dev` serves the shell on port 3000. `dotnet run` serves the API on port 5080. Placeholder routes render their page names. The Vite app is no longer the running frontend.

### Phase 2 — Mock JSON and the ASP.NET Core API

- **Objective:** The catalog and a validated mock order work before the real UI exists.
- **Features:** Seed JSON, EF Core model, InMemory seeding, product and order endpoints, server-side pricing.
- **Files:** `SeedData/*.json`, `AppDbContext.cs`, `DbSeeder.cs`, models, DTOs, services, both controllers.
- **Skills:** C# models, `System.Text.Json`, EF Core `DbContext` and LINQ, REST status codes, decimal money, validation that does not trust the client.
- **Acceptance criteria:** The three product endpoints return the T-shirt and its options. `POST /api/orders` for Navy, Extra Large, Wave, quantity 2 returns 201 with subtotal 78, shipping 5, and total 83. A bad design id or a quantity of 0 returns 400. A missing order id returns 404. Restarting the API removes the created order and keeps the catalog.

### Phase 3 — Product display and customization

- **Objective:** The product route loads the API on the server, and the client builder updates the preview and price locally.
- **Features:** server fetch of the product and options, product summary, all four selectors, SVG preview, quantity, price summary. Defaults are White, Medium, Mountain Line, and quantity 1.
- **Files:** `lib/api.ts`, `app/page.tsx`, `app/error.tsx`, product client components, `assets/ShirtPreview.tsx`, `lib/pricing.ts`.
- **Skills:** Server Components, hooks, props, component composition, TypeScript types, controlled form controls, immediate derived UI.
- **Acceptance criteria:** With the API running, the page shows the description and a $28.00 starting price. Choosing Navy, Extra Large, and Wave changes the preview and shows a $39.00 unit price. Changing quantity to 2 shows a $78.00 line total. Stopping the API shows the route error and a retry action.

### Phase 4 — Redux shopping cart

- **Objective:** Configured shirts can be added, merged, updated, and removed, with totals derived from cart state and server-provided catalog props.
- **Features:** cart slice, header count, cart page, line customizations, subtotal, shipping, total.
- **Files:** `features/cart/cartSlice.ts`, `lib/cartKey.ts`, cart components, `app/cart/page.tsx`, `Header.tsx`.
- **Skills:** Redux Toolkit reducers, selectors, `StoreProvider`, lifting shared cart state out of the builder, a dictionary-style merge.
- **Acceptance criteria:** Adding the same shirt twice shows one line with quantity 2. Adding a different color shows a second line. The displayed options match the selections. Updating a quantity or removing a line updates the totals. A $78.00 shirt subtotal shows $5.00 shipping and an $83.00 total. An empty cart shows a $0.00 total and no shipping charge. A refresh of the cart page still shows the cart for that browser session.

### Phase 5 — Mock order submission and confirmation

- **Objective:** Checkout posts selections, shows the server totals, and clears the cart.
- **Features:** `submitOrder`, client navigation to `/orders/[orderId]`, server-rendered confirmation, disabled submit while the request is in flight, error message on 400 or a network failure.
- **Files:** `features/order/orderSlice.ts`, `OrderConfirmation.tsx`, `app/orders/[orderId]/page.tsx`, `not-found.tsx`, submit button in `OrderSummary`.
- **Skills:** `createAsyncThunk`, HTTP 201 handling, Server Component read of the confirmation, keeping the client and server responsibilities separate.
- **Acceptance criteria:** Submitting the $83.00 cart navigates to `/orders/{id}` and shows the API totals and option names. The cart count returns to 0. Refreshing the confirmation still loads that order while the API process is up. A validation error stays on the cart and shows the API message.

### Phase 6 — Responsive design and accessibility

- **Objective:** The same flow is usable on a phone and from the keyboard.
- **Features:** stacked layout under 768px, two-column builder on a wide screen, visible focus, selected-state styling, contrast pass, live price announcement.
- **Files:** `global.css` and small component style updates. Fluent UI `Button`, `Spinner`, `MessageBar`, and text styles are used for actions, loading, and errors inside Client Components. Selectors stay native controls styled to match.
- **Skills:** responsive CSS, semantic HTML, keyboard access, Fluent UI used where it helps.
- **Acceptance criteria:** At 375px and at 1280px, the preview, options, cart lines, and totals are readable without horizontal scrolling. Every control has a visible name. Tab order follows the page. The selected color, size, and design are obvious without relying on color alone. The price region announces updates. Sand and White swatches remain visible on a light page because each swatch has a border and a text label.

### Phase 7 — Testing and error handling

- **Objective:** Lock the behavior that is easy to break: selection, cart math, and server pricing.
- **Features:** Vitest and React Testing Library setup for Client Components, the frontend cases below, xUnit service tests, a consistent error display for load and submit failures.
- **Files:** `frontend/test/renderWithProviders.tsx`, client component tests, `PricingServiceTests.cs`, `OrderServiceTests.cs`.
- **Skills:** automated UI tests, reducer coverage through the UI, a request-safe test store from `makeStore()`, xUnit, EF Core InMemory in a test with a unique database name per test.
- **Acceptance criteria:** `npm test` and `dotnet test` pass. The cases in the testing section exist. A failed server fetch and a failed submit are visible in the UI.

### Phase 8 — README and deployment preparation

- **Objective:** A reviewer can run both apps and understand the architecture from the README.
- **Features:** root README, `API_BASE_URL` for the Next.js server, `npm run build`, documented local run steps.
- **Files:** `README.md`, `frontend/.env.example`.
- **Skills:** technical writing, Git, build and run workflow, a basic deployment story.
- **Acceptance criteria:** A clean checkout can run the API and the Next.js app by following the README. The README covers the points in the GitHub section below. `npm run build` succeeds.

Each phase should land as its own commit when commits are requested. The working MVP is complete at the end of Phase 5. Phases 6 through 8 make it reviewable.

## 11. Testing strategy

Client component tests render with `renderWithProviders`, which calls `makeStore()` for that test and wraps the tree in `StoreProvider` or an equivalent `Provider`. They do not need a running API. Cart behavior is tested through the buttons, which dispatch the real reducers. Catalog data is passed as props, the same way the Server Component will pass it.

Vitest and React Testing Library:

- The builder renders the four colors, four sizes, and three designs
- Choosing Navy, Extra Large, and Wave updates the preview name and the unit price to $39.00
- Adding that configuration, then adding it again, shows one cart line with quantity 2 and the selected option names
- Changing that line's quantity to 1 updates the line total and the order total
- Removing the line leaves an empty cart and a $0.00 total
- A cart whose subtotal is $78.00 shows shipping of $5.00 and a total of $83.00

`lib/pricing.ts` gets direct unit tests for the zero-adjustment case and the Navy / Extra Large / Wave case, so the UI tests and the formula stay aligned.

`lib/api.ts` gets one test with a mocked `fetch` so the product URL and a non-OK response are covered. Server Component pages themselves are not mounted in jsdom.

Backend xUnit tests use EF Core InMemory with a unique database name per test and the seeder:

- Navy / Extra Large / Wave, quantity 2, yields unit price 39, line total 78, shipping 5, total 83
- White / Small / Mountain Line, quantity 1, yields unit price 28, shipping 5, total 33
- Quantity 0, an unknown design id, and an empty item list each return errors and do not insert an order
- Two identical request lines merge quantities before the total is calculated
- A client-supplied price field, if posted as extra JSON, does not change the calculated total

That is the full planned test set. No snapshot suite, no custom test framework, and no browser automation.

## 12. Accessibility

- Page landmarks: one `main`, a `header`, and a descriptive `h1` on each page
- Each selector group is a `fieldset` with a `legend` (Color, Size, Artwork, Quantity)
- Size and artwork use native radio inputs so arrow keys and tabbing work without custom key handlers. The artwork radio label includes the design name and its price adjustment
- Color options are buttons in a `radiogroup`, with `aria-checked` and an accessible name that includes the color name ("Navy, selected" when active). The color name is also visible text
- The selected option has a visible ring and the word or state "Selected", in addition to the swatch color
- Quantity is a labeled numeric control with decrease and increase buttons. The buttons expose "Decrease quantity" and "Increase quantity"
- The price summary sits in an `aria-live="polite"` region
- Errors use a Fluent `MessageBar` with a role that is announced
- The cart is a list. Each remove button is named with the configuration, for example "Remove Navy, Extra Large, Wave"
- After a line is removed, focus moves to the next remove button or to the empty-cart message
- Focus styles stay visible. The palette keeps text and prices in dark ink on a light background. Swatches are not the only way to tell colors apart
- The layout reflows to one column on a narrow viewport. Targets are large enough to tap

The preview SVG is decorative when the adjacent text already names the color and artwork, and it is hidden from the accessibility tree with `aria-hidden`.

## 13. GitHub and deployment recommendations

### README contents

- What the app is, in one short paragraph, and a screenshot of the builder and the cart once the UI exists
- MVP scope, including mock checkout and the InMemory lifetime
- Architecture diagram from this plan and a short description of the request path: Server Component or client thunk, ASP.NET Core controller, service, EF Core, InMemory data
- Why the product page is a Server Component and the builder is a Client Component
- Why `makeStore()` is created per request inside `StoreProvider`
- Why InMemory plus JSON was chosen, and the fact that orders reset on restart
- Why the API recalculates prices
- How to run: `dotnet run` from the API project, `npm install` and `npm run dev` from `frontend`, then open the Next.js URL
- How to run `npm test` and `dotnet test`
- Environment variable `API_BASE_URL` for the Next.js server, and the `/api` rewrite for browser calls
- Folder map
- The author's responsibilities: the Next.js UI, Redux cart, API, seeding, pricing, tests, and this write-up

### Deployment preparation, not a required hosted environment

The local pair of processes is the demo. Phase 8 prepares a Next.js production build and an API base URL so the Next.js server and the API can be hosted separately later. The API has to stay running for orders to exist. A static host alone cannot hold the InMemory orders or run the Server Components.

Suggested later hosting, outside this MVP: the Next.js app on a Node host, and the API on a .NET host, with CORS updated to that site origin. No database server is required.

### Git

The repo already exists at `https://github.com/LorenNicole/shopping`. Ignore `node_modules`, `.next`, `dist`, `bin`, `obj`, and `.env.local`. Commit by phase when a commit is requested. The README is the last phase so it describes the code that was actually built.

### Skills this project is meant to show

- **Hooks, props, and composition:** the builder splits preview, selectors, price, and the add button, and passes selection state downward
- **TypeScript:** DTO types, slice state, and the pricing helper
- **Next.js App Router:** Server Components load product and order data, Client Components handle interaction, and the file-based routes replace React Router
- **Responsive HTML and CSS:** the phase 6 layout
- **Accessible UI:** labeled groups, keyboard radios, live price, named cart actions
- **Redux Toolkit:** cart reducers, derived totals, `createAsyncThunk` for order submit, and a request-safe `StoreProvider`
- **C# and ASP.NET Core:** controllers, validation, Problem Details, status codes
- **EF Core and LINQ:** seed, query options, persist the order graph in memory
- **Frontend and backend communication:** server fetch, Next.js rewrite, server-owned totals
- **Data structures and algorithms:** adjustment dictionary and cart-line key merge
- **Git:** phased commits and a readable README
- **Tests:** Vitest, React Testing Library, and xUnit
- **Maintainability:** thin controllers, pure pricing function, a clear server and client boundary
- **Deployment knowledge:** production build, API base URL, and an explanation of what must stay running

## 14. Optional future enhancements

These stay out of the first build.

- Persist the cart in `localStorage` so a refresh keeps lines
- A `POST /api/pricing/quote` endpoint so the browser can display a server price without duplicating the formula
- A second customizable product reusing the same builder
- Replace `UseInMemoryDatabase` with a persistent EF Core provider and a migration, leaving services unchanged
- A short order-list endpoint for the current process
- Richer Fluent UI theming

Authentication, card payments, an admin dashboard, Next.js route handlers that replace the C# API, and a SQL database stay out of the project even as follow-ups. They would change the scope more than they would show the target skills.
