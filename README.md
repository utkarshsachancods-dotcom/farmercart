# FarmerCart — Full-Stack Agricultural E-Commerce Platform

**Live Website:** https://utkarshsachancods-dotcom.github.io/farmercart/

FarmerCart is a full-stack agricultural e-commerce platform connecting farmers directly with buyers for Seeds, Fertilizers, Pesticides, Fresh Crops, Grocery staples, and Farming Tools. It includes a responsive multi-page storefront, dedicated product detail pages, wishlist, promo codes, customer reviews, order tracking, seller/admin dashboards, and a Node.js REST API backend with persistent database storage.

## Key Features
- **Full Product Catalog (`products.js`):** 155 products across 6 categories with custom SVG illustrations.
- **Dedicated Product Detail Pages (`product.html`):** Full product info, quantity selector, farmer Call/WhatsApp links, customer ratings & reviews, and related products.
- **Authentication & Roles (`login.html`):** Buyer, Farmer Seller, and Admin accounts with `scrypt` password hashing and HMAC-SHA256 tokens on the backend.
- **Cart, Wishlist & Promo Codes (`cart.html`, `wishlist.html`, `checkout.html`):** Persistent cart & wishlist, dynamic subtotal/delivery calculation, and coupon validation (`KISAN10`, `WELCOME50`, `FREEDEL`).
- **Live Order Tracking & Cancellation (`orders.html`):** 5-stage order tracking (`Ordered → Packed → Shipped → Out for Delivery → Delivered`) plus order cancellation before packing.
- **Farmer Seller & Admin Dashboard (`farmernew.html`, `add-product.html`, `farmer-register.html`):** Publish/delete products, update order fulfillment statuses, and review customer support tickets (`help.html`).
- **Node.js Backend + Database (`server/server.js`, `server/schema.sql`):** Zero-dependency Node.js REST API with JSON database persistence (`server/db.json`) and SQL schema reference, plus seamless GitHub Pages fallback (`api.js`).

## Demo Accounts
- **Buyer:** `9876543211` / `buyer123`
- **Farmer Seller:** `9000000001` / `farmer123`
- **Admin:** `admin@farmercart.in` / `admin123`

## Running with the Backend Locally
Requires **Node.js** (v18+ recommended, zero `npm install` needed):
```bash
node server/server.js
```
Then open `http://localhost:5000`.

## API Endpoints
- `GET /api/health` — Server health check
- `POST /api/auth/register` / `POST /api/auth/login` / `GET /api/auth/me`
- `GET /api/products` / `GET /api/products/:id` / `POST /api/products` / `DELETE /api/products/:id`
- `POST /api/products/:id/reviews` — Submit customer rating & review
- `GET /api/cart` / `PUT /api/cart` & `GET /api/wishlist` / `POST /api/wishlist/toggle`
- `POST /api/coupons/validate` — Validate promo codes (`KISAN10`, `WELCOME50`, `FREEDEL`)
- `GET /api/orders` / `POST /api/orders` / `PATCH /api/orders/:id/status` / `PATCH /api/orders/:id/cancel`
- `GET /api/farmers` & `GET /api/support` / `POST /api/support`
