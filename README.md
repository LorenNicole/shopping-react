# Custom Product Builder

Custom Product Builder is a small shop for one Classic Cotton T-shirt. A shopper chooses a color, size, artwork, and quantity, watches the preview and price update, adds that configuration to a cart, and places a mock order.

![Shirt builder with Navy, Extra Large, and Wave selected, quantity 2, line total $78.00](docs/builder.png)

Navy, Extra Large, and Wave is $39.00 each. Quantity 2 is a $78.00 line.

![Cart with that shirt, $5.00 shipping, and an $83.00 total](docs/cart.png)

## MVP scope

The shop sells one product, the Classic Cotton T-shirt.

- Colors: White, Navy, Forest, Sand
- Sizes: Small, Medium, Large, Extra Large
- Artworks: Mountain Line, Sun Circle, Wave
- Live SVG preview and a price that updates as the options change
- A cart that lasts for the browser session. Refreshing the page clears it
- Mock checkout. The API calculates the total that is charged
- Flat shipping of $5.00 when the subtotal is above zero, and $0.00 when the cart is empty
- Orders stored in an EF Core InMemory database until the API process stops

The base price is $28.00. Navy adds $2.00, Extra Large adds $3.00, and Wave adds $6.00. White, Small, and Mountain Line add $0.00, so that configuration stays at $28.00. Checkout records the order and skips accounts and card payment.

## Architecture

```mermaid
flowchart LR
  subgraph nextApp [Next.js App Router]
    ServerPages[Server Components]
    ClientUI[Client Components]
    LocalState[Builder state]
    StoreProvider[StoreProvider]
    Redux[Redux cart]
    ServerPages --> ClientUI
    ClientUI --> LocalState
    ClientUI --> StoreProvider
    StoreProvider --> Redux
  end

  subgraph api [ASP.NET Core Web API]
    Controllers[Controllers]
    Services[Product, order, and pricing services]
    Controllers --> Services
  end

  subgraph data [Data]
    DbContext[EF Core DbContext]
    InMemory[InMemory database]
    JsonFiles[JSON seed files]
    Services --> DbContext
    DbContext --> InMemory
    JsonFiles -->|"seed once at startup"| InMemory
  end

  ServerPages -->|"server fetch of product and order"| Controllers
  Redux -->|"client POST of the order"| Controllers
```

A page load and an order submit take different paths.

The product page, the cart page, and the order confirmation are Server Components. They call the ASP.NET Core API at `API_BASE_URL` (default `http://localhost:5080`) and pass the product, options, or saved order down as props.

The builder, preview, and cart are Client Components. Color, size, artwork, and quantity stay in React state inside `ProductBuilder`. The cart lives in Redux. Placing an order is a client thunk that posts product, color, size, design, and quantity to `/api/orders`. `frontend/next.config.ts` rewrites `/api/:path*` to the same API base URL, so the browser calls a same-origin path and the API host stays in the Next.js server config.

Controllers translate HTTP into service calls and status codes. Services validate, price, and query through EF Core. `AppDbContext` and the `UseInMemoryDatabase` registration in `Program.cs` are where the InMemory provider is chosen.

Two small algorithms sit on that path.

- **Price lookup.** Adjustments are indexed by option type and option id. Unit price is the base price plus the color adjustment, the size adjustment, and the design adjustment. A missing adjustment is $0.00.
- **Cart merge.** A line key is `productId-colorId-sizeId-designId`. Adding the same shirt increases its quantity, up to 10. A different color, size, or artwork is a separate line.

## Why the product page is a Server Component

`frontend/app/page.tsx` loads the shirt and its options on the server, then renders the builder with that data. The builder updates the preview and the price in the browser as the shopper clicks, using the catalog it already received. The cart page loads the same options so each line can be named and priced from the ids in the cart. The confirmation page loads `GET /api/orders/{id}` on every request, including a refresh, while that API process is still running.

The builder is a Client Component because the preview and the selectors have to change on the click. That in-progress configuration is separate from the cart. Leaving the product page can reset it.

## Why `makeStore()` is created per request

`makeStore()` returns a new Redux store. The app keeps no module-level store. `StoreProvider` holds the store in a ref and calls `makeStore()` only when that ref is empty. Each server request gets its own store, and the browser reuses the same store after hydration. The root layout renders `StoreProvider` around the app. Server pages stay outside the store and pass catalog and order data in as props.

## Why InMemory plus JSON

The catalog is authored as JSON in `backend/CustomProductBuilder.Api/SeedData`. When the API starts and the product set is empty, the seeder copies those files into an EF Core InMemory database named `CustomProductBuilder`. The API reads and writes that database with LINQ. Orders stay in memory for the life of the process. The next startup loads the catalog from JSON again and starts with an empty order set. A persistent database later would replace `UseInMemoryDatabase` in `Program.cs`. Controllers and services would keep the same `DbContext`, queries, and DTOs.

## Why the API recalculates prices

The browser previews a price with the same rule as the server, so the builder can update without another request. The order body contains only the selected ids and the quantity. `OrderService` loads the catalog, prices each line, adds shipping, and saves those amounts on the order. The confirmation shows the totals the API stored.

## Run it locally

Install the .NET 10 SDK and Node.js 22. Start the API and the shop in two terminals.

From `backend/CustomProductBuilder.Api`:

```bash
dotnet run --launch-profile http
```

The API listens at <http://localhost:5080>.

From `frontend`:

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

The Next.js server uses `http://localhost:5080` when `API_BASE_URL` is unset, so this local pair needs no env file. To point the shop at another API, copy `frontend/.env.example` to `frontend/.env.local` and set `API_BASE_URL` with no trailing slash. Set it before `npm run dev`, `npm run build`, or `npm start`. Server Components read it when they fetch. The `/api` rewrite reads it when the Next.js process starts. `.env.local` stays untracked.

## Production build

With the API already running, from `frontend`:

```bash
npm run build
npm start
```

`npm start` serves the production app at <http://localhost:3000>. The API process has to keep running for the catalog and for any order to exist. A static host can serve neither the Server Components nor the InMemory orders.

The local pair of processes is the demo. A later split would put the Next.js app on a Node host and the API on a .NET host, set `API_BASE_URL` to that API, and change the CORS origin in `Program.cs` from `http://localhost:3000` to the shop's origin. This demo does not need a database server.

## Tests

From `frontend`:

```bash
npm test
```

Vitest and React Testing Library cover the shared price rule, the catalog request, shirt selection, cart totals, and the messages shown when a page load or an order fails. The frontend tests supply their own catalog and mock `fetch`.

From `backend`, stop the API first so the test build can write the API output, then:

```bash
dotnet test CustomProductBuilder.Api.Tests/CustomProductBuilder.Api.Tests.csproj
```

The xUnit tests use a new InMemory database for each test. They cover server pricing, merged order lines, and orders the API rejects.

## Folder map

```text
frontend/
  app/                         routes, error UI, StoreProvider
  components/                  builder, cart, confirmation, error notice
  features/cart/               cart slice
  features/order/              submitOrder thunk
  lib/                         API fetch, pricing, cart key, store
  assets/ShirtPreview.tsx      SVG shirt
  test/                        Vitest setup and component tests
  next.config.ts               /api rewrite
  .env.example                 API_BASE_URL
backend/
  CustomProductBuilder.Api/
    Controllers/  Data/  Dtos/  Models/  Services/  SeedData/
  CustomProductBuilder.Api.Tests/
docs/
  builder.png
  cart.png
```

## Author

Loren Nicole Simons built the Next.js UI, the Redux cart, the ASP.NET Core API, the JSON seeding, the pricing, the tests, and this write-up.
