# FarmerCart

**Live Website:** https://utkarshsachancods-dotcom.github.io/farmercart/

FarmerCart is a front-end agricultural e-commerce web project built with HTML, CSS, and vanilla JavaScript. It helps farmers and buyers browse seeds, fertilizers, pesticides, fresh crops, grocery staples, and farming tools, while allowing local farmers to register as sellers and list their produce.

## Features
- **Product Catalog (`products.js`):** 155 products across Seeds, Fertilizer, Pesticides, Fresh Crops, Grocery, and Tools.
- **Search, Filter & Sort (`available.html`):** Filter by category, price range, search query, and sort by popularity, price, or rating.
- **Direct Farmer Contact:** Product cards include direct Call and WhatsApp links to connect with farmers.
- **Farmer Seller Portal (`farmer-register.html`, `farmernew.html`, `add-product.html`):** Register as a farmer seller and publish listings stored in `localStorage`.
- **Cart, Checkout & Order Tracking (`cart.html`, `checkout.html`, `orders.html`):** Dynamic quantity/subtotal calculation, free delivery threshold above ₹499, and 5-step order tracking.
- **Crop Info Guide (`crop.html`):** Kharif, Rabi, and Zaid sowing reference and seed rates.
- **Responsive Design & Bilingual Toggle (`style.css`, `main.js`):** Mobile navigation drawer (`☰ Menu`) and English / हिन्दी UI toggle.

## Project Structure
- `index.html` — Home page with hero banner, categories, and featured deals
- `available.html` — Full searchable & filterable product catalog
- `seeds.html`, `fertilizer.html`, `pesticides.html`, `fresh-crops.html`, `grocery.html` — Category pages
- `crop.html` — Crop info & seasonal sowing guide
- `farmernew.html`, `farmer-register.html`, `add-product.html` — Farmer seller registration & listings
- `cart.html`, `checkout.html`, `orders.html` — Shopping cart, checkout, and order tracking
- `login.html`, `help.html` — Demo OTP login and FAQ/support page
- `style.css`, `main.js`, `products.js`, `images/` — Shared styles, logic, catalog data, and SVG illustrations

## Running Locally
Open `index.html` directly in a browser or serve the folder with any static HTTP server.

## Basic Git Workflow
```bash
git status
git add .
git commit -m "Describe your change"
git push origin main
```
