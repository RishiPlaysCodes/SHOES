# 👟 BABA FOOTWEAR — 3D Footwear Store

A premium, **zero-build** e-commerce website for BABA FOOTWEAR with an immersive
**interactive 3D product viewer**. No frameworks, no build step, no server required —
just open it or host it anywhere (GitHub Pages, Netlify, any static host).

![home](.kiro/artifacts/screenshots/01-home.png)

## ✨ Features

- **Live 3D product viewer** — every shoe renders as a real 3D model you can drag to
  rotate, scroll to zoom, and re-colour with the "3D Colour Studio" (built with Three.js).
- **Full shop** — category browse, search, sort (price / rating / discount) and price filter.
- **Product pages** — sizes, colours, quantity, add-to-cart, buy-now, wishlist, reviews.
- **Cart & wishlist** — persistent (saved in your browser), live cart drawer, coupons.
- **Secure checkout** — strict client-side validation for contact, address & payment,
  coupon codes, order summary and an order confirmation page.
- **Store Manager (Admin)** — add / edit / delete products with image upload, all without
  touching code. See below.
- **Responsive** — works on mobile, tablet and desktop.
- **Safe by design** — it's a fully static site (no backend to hack), user input is
  escaped, and no real payment/card data is ever processed or stored.

## 🚀 Run it

**Option A — just open it:** double-click `index.html`.
(An internet connection is needed the first time so the 3D engine can load from CDN.)

**Option B — local server (recommended):**
```bash
cd baba-footwear
python3 -m http.server 8080
# then open http://localhost:8080
```

**Option C — host it free on GitHub Pages:**
1. Push this folder to a GitHub repo.
2. Repo → **Settings → Pages** → Source: `main` branch, `/root` (or `/baba-footwear`).
3. Your live link appears in a minute.

## 🛠️ Managing products (for the shop owner)

1. Click the ⚙️ gear icon in the header (or go to `#/admin`).
2. Enter the passcode: **`baba123`**
3. Add / edit / delete products, upload images, set prices, sizes, colours & stock.

Your products are saved in the browser. To change the passcode, edit `PASSCODE` at the
top of `assets/js/admin.js`.

> ⚠️ **Important for a real public shop:** the admin here is a *client-side* gate meant
> for a demo / single-owner device. If you sell to the public and need product data shared
> across all visitors and truly secure management, that requires a small backend/database.
> I can help you add that next.

## 🎟️ Demo coupons

`BABA10` (10% off) · `FLAT200` (₹200 off over ₹1499) · `WELCOME15` (15% off over ₹2000)

## 📁 Structure

```
baba-footwear/
├── index.html              # app shell (loads Three.js via CDN)
└── assets/
    ├── css/styles.css      # full design system
    └── js/
        ├── data.js         # sample products, categories, coupons
        ├── store.js        # cart / wishlist / products (localStorage)
        ├── shoe3d.js       # procedural 3D sneaker (Three.js)
        ├── ui.js           # header, footer, cart drawer, toasts
        ├── pages.js        # home, shop, product, cart, checkout…
        ├── admin.js        # store manager
        └── app.js          # hash router + bootstrap
```

Made with ❤️ for BABA FOOTWEAR.
