# ShopEase — E-Commerce Shopping Website

A complete, multi-page frontend e-commerce shopping application built from scratch using **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Browser LocalStorage**—designed for frontend developer portfolios without external CSS/JS frameworks or paid APIs.

## Features Implemented
- **12 Connected Pages**: Home (`index.html`), Shop (`products.html`), Product Details (`product-details.html`), Cart (`cart.html`), Wishlist (`wishlist.html`), Checkout (`checkout.html`), Order Confirmation (`order-success.html`), Login (`login.html`), Register (`register.html`), Customer Profile (`profile.html`), About (`about.html`), and Contact (`contact.html`).
- **30-Product Catalog Across 6 Categories**: Electronics, Men's Fashion, Women's Fashion, Footwear, Accessories, and Home & Living, with ratings, discounts, stock counts, color/size options, and fallback image handling.
- **Combined Search, Filtering & Sorting**: Search by product name/category/description, filter by category and min/max price, and sort by popularity, price, rating, or newest arrival.
- **Persistent Cart & Wishlist**: Add/remove items, adjust quantities within stock limits, calculate subtotals/delivery/totals, and persist state via `shopease_cart` and `shopease_wishlist`.
- **Demo Auth, Checkout & Order History**: Register/login/logout demo users (`shopease_users`, `shopease_currentUser`), place demo orders (`shopease_orders`), and inspect order history on the profile page.

## Folder Structure
```text
ShopEase/
├── index.html
├── products.html
├── product-details.html
├── cart.html
├── wishlist.html
├── checkout.html
├── order-success.html
├── login.html
├── register.html
├── profile.html
├── about.html
├── contact.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── data.js
│   ├── products.js
│   ├── cart.js
│   ├── wishlist.js
│   ├── auth.js
│   ├── checkout.js
│   └── profile.js
├── assets/
│   └── images/
└── README.md
```

## How to Run Locally (VS Code & Live Server)
1. Extract `ShopEase.zip` to a local folder.
2. Open the `ShopEase` folder in **Visual Studio Code**.
3. Install/open the **Live Server** extension and click **Go Live** on `index.html` (or serve the folder with any static HTTP server).

> **Note**: Authentication and order placement are frontend demonstrations using LocalStorage and are not intended for production security or real payment processing.
