# ShopHub — E-commerce Platform + CRM

Full-stack app: **React** (Vite) frontend, **Node.js + Express** backend, **MySQL** database (built and tested against XAMPP's MySQL/phpMyAdmin).

## Project structure
```
ecommerce-crm/
├── backend/     Express API (auth, products, cart, orders, customers, tickets, analytics)
└── frontend/    React app (storefront + admin CRM dashboard)
```

## 1. Set up the database (XAMPP)

1. Start **Apache** and **MySQL** from the XAMPP control panel.
2. Open **phpMyAdmin** (http://localhost/phpmyadmin).
3. Click **Import**, choose `backend/schema.sql`, and run it.
   - This creates the `ecommerce_crm` database, all tables, one admin account, and 5 sample products.
   - Alternatively from a terminal: `mysql -u root -p < backend/schema.sql`

**Demo admin login:** `admin@shop.com` / `Admin123!`

## 2. Run the backend

```bash
cd backend
cp .env.example .env
# edit .env if your XAMPP MySQL uses a non-default user/password (default XAMPP: user=root, password="")
npm install
npm run dev        # or: npm start
```
The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 3. Run the frontend

```bash
cd frontend
cp .env.example .env   # points VITE_API_URL at the backend, defaults to http://localhost:5000/api
npm install
npm run dev
```
The app runs at `http://localhost:5173`.

## Feature map

### E-commerce (shopper-facing)
| Feature | Where |
|---|---|
| Registration / login (JWT) | `Register.jsx`, `Login.jsx` → `POST /api/auth/register`, `/login` |
| Product catalog, search & filters | `Products.jsx` → `GET /api/products` |
| Shopping cart | `Cart.jsx`, `CartContext` → `/api/cart` |
| Checkout flow | `Checkout.jsx` → `POST /api/orders` (transactional: validates stock, decrements inventory, clears cart) |
| Order history & status | `OrderHistory.jsx` → `GET /api/orders` |
| Support tickets (customer side) | `Support.jsx` → `/api/tickets` |

### CRM (admin-only, under `/admin`)
| Feature | Where |
|---|---|
| Customer profiles + purchase history | `admin/Customers.jsx`, `admin/CustomerDetail.jsx` → `/api/customers` |
| Order management (status updates) | `admin/OrdersManagement.jsx` → `/api/orders/admin/all`, `PUT /api/orders/:id/status` |
| Inventory control (add/edit/delete products) | `admin/Inventory.jsx` → `/api/products` (POST/PUT/DELETE) |
| Support ticketing (reply + resolve) | `admin/Support.jsx` → `/api/tickets` |
| Analytics dashboard | `admin/Analytics.jsx` → `GET /api/analytics/summary` (total sales, orders, customers, low-stock alerts, top products) |

## Auth model
- Passwords hashed with bcrypt; sessions are stateless JWTs stored in `localStorage` and sent as `Authorization: Bearer <token>`.
- `role` is `customer` or `admin`. Admin-only routes are protected both in the API (`requireAdmin` middleware) and in the UI (`AdminRoute`).
- To make a new user an admin, update their row in MySQL: `UPDATE users SET role='admin' WHERE email='you@example.com';`

## Notes
- Product images use placeholder URLs (picsum.photos) in the seed data — swap `image_url` for real product photos as needed.
- CORS is restricted to `CLIENT_URL` in `.env` (defaults to the Vite dev server).
- This is a learning/demo-grade project: for production you'd add refresh tokens, rate limiting, input validation (e.g. Zod/Joi), HTTPS, and file-upload handling for product images.
