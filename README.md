# ShopSphere — Full Stack E-Commerce Platform

A complete online store: product browsing, cart, checkout, order history, JWT
authentication with role separation, and an admin dashboard for managing
products and orders.

**Stack:** React (Vite) · Node.js · Express · MongoDB · Mongoose · JWT

```
shopsphere/
├── server/      Express + MongoDB REST API
└── client/      React storefront (Vite)
```

---

## 1. Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- A MongoDB database — either:
  - **Local:** install MongoDB Community Server and run `mongod`, or
  - **Free cloud option:** create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and copy its connection string

---

## 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in:

```
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere   # or your Atlas connection string
JWT_SECRET=some_long_random_string                # any random string works
PORT=5000
CLIENT_URL=http://localhost:5173
```

Seed the database with a demo admin account and sample products:

```bash
npm run seed
```

This creates:
- An admin login: **admin@shopsphere.com / admin1234**
- 6 sample products across a few categories

Start the API:

```bash
npm run dev      # auto-restarts on file changes (nodemon)
# or
npm start        # plain node
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`
to confirm it's up.

---

## 3. Frontend setup

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

The default `.env` already points at `http://localhost:5000/api`, which matches
the backend's default port — no changes needed unless you changed `PORT` above.

Start the dev server:

```bash
npm run dev
```

Visit `http://localhost:5173`.

---

## 4. Trying it out

1. **Browse as a guest** — products, search, and category filters all work
   without logging in.
2. **Register a new account** (or log in as the seeded admin) to add items to
   a cart and check out.
3. **Place an order** — the checkout flow collects a shipping address and a
   (simulated, non-functional) card form, then creates a real order, decrements
   product stock, and clears the cart.
4. **View order history** at `/orders`.
5. **Log in as admin** (admin@shopsphere.com / admin1234) and visit `/admin` to:
   - Add, edit, or delete products
   - View all customer orders and update their status (pending → paid →
     shipped → delivered)

---

## 5. Building for production

```bash
cd client
npm run build      # outputs static files to client/dist
```

Serve `client/dist` with any static host (Vercel, Netlify, nginx, etc.), and
deploy `server/` to any Node host (Render, Railway, Fly.io, etc.) with your
production `MONGO_URI` and `JWT_SECRET` set as environment variables. Update
`CLIENT_URL` on the server and `VITE_API_URL` on the client to match your
deployed URLs.

---

## 6. API overview

| Method | Route                      | Auth        | Description                       |
|--------|-----------------------------|-------------|------------------------------------|
| POST   | `/api/auth/register`        | —           | Create a shopper account           |
| POST   | `/api/auth/login`           | —           | Log in, receive a JWT              |
| GET    | `/api/auth/me`               | required    | Current user                       |
| GET    | `/api/products`             | —           | List/search/filter products        |
| GET    | `/api/products/:id`         | —           | Single product                     |
| POST   | `/api/products`             | admin       | Create product                     |
| PUT    | `/api/products/:id`         | admin       | Update product                     |
| DELETE | `/api/products/:id`         | admin       | Delete product                     |
| GET    | `/api/cart`                  | required    | Get current user's cart            |
| POST   | `/api/cart/items`            | required    | Add item to cart                   |
| PUT    | `/api/cart/items/:productId` | required    | Update item quantity               |
| DELETE | `/api/cart/items/:productId` | required    | Remove item                        |
| POST   | `/api/orders`                 | required    | Place an order (checkout)          |
| GET    | `/api/orders/my`              | required    | Current user's order history       |
| GET    | `/api/orders/:id`             | owner/admin | Single order                       |
| GET    | `/api/orders`                  | admin       | All orders                         |
| PUT    | `/api/orders/:id/status`       | admin       | Update order status                |

---

## Notes

- Checkout is a **simulated payment flow** — no real charge is made and no
  card data is transmitted or stored anywhere. It exists to demonstrate a
  complete order pipeline (address → payment selection → order creation →
  stock decrement → confirmation).
- Passwords are hashed with bcrypt before storage; the password field is
  excluded from all API responses by default.
