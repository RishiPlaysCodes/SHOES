# 👟 BABA FOOTWEAR — 3D Footwear Store

A premium, **zero-build** e-commerce website with an **interactive 3D product viewer**,
a real **admin panel**, **real-time orders**, **WhatsApp order alerts** and a
**delivery-partner assignment** system.

- Works instantly in **demo mode** (browser storage) — great for trying it out.
- Connect a **free Supabase** backend to go fully live: shared products/orders for
  everyone, photo uploads, real-time order notifications, and delivery management.

![home](.kiro/artifacts/screenshots/01-home.png)

---

## 🚀 Run / Host (free)

**Open locally:** double-click `index.html` (needs internet the first time for the 3D + backend libraries).

**Local server:**
```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

**Host free on GitHub Pages:** Repo → **Settings → Pages → Source: GitHub Actions**.
Live at `https://<username>.github.io/<repo>/`.

---

## 🟢 Go LIVE with a free backend (Supabase) — one-time, ~10 min

Until you do this, the site runs in **demo mode** (data saved only in your own browser).
To make products/orders shared for **everyone** and enable photo uploads + real-time orders:

### 1. Create a free Supabase project
- Go to **[supabase.com](https://supabase.com)** → sign up → **New project** (free tier).

### 2. Create the database
- In your project: **SQL Editor → New query** → paste the whole of
  **`supabase-setup.sql`** (in this repo) → **Run**.
- This creates the tables, security rules, image storage and realtime.

### 3. Create your owner login
- **Authentication → Users → Add user** → set your email + password.
  (This is how you'll log into the admin panel. Create just one, for yourself.)

### 4. Paste your keys into the site
- **Project Settings → API** → copy **Project URL** and the **anon public** key.
- Open **`assets/js/config.js`** and fill in:
  ```js
  SUPABASE_URL: 'https://xxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGci....(long key)',
  ```
- Save, commit & push. Done — the site is now **live for everyone**. 🎉

---

## 📱 WhatsApp order alerts (free, optional)

Get a WhatsApp message the moment an order is placed:

1. On WhatsApp, message **`+34 644 84 71 89`** (CallMeBot) with the text:
   **`I allow callmebot to send me messages`**
2. You'll receive your personal **API key** in reply.
3. In **`assets/js/config.js`** set:
   ```js
   OWNER_WHATSAPP: '919812345678',   // your number, country code, no + or spaces
   CALLMEBOT_APIKEY: 'your-key-here',
   ```

> This is a free personal-use service. For high volume / multiple recipients later,
> upgrade to the official WhatsApp Business API — I can help wire that up.

---

## 🛠️ Admin panel (Store Manager)

Open the **⚙️ gear** in the header (or go to `#/admin`).

- **Live mode:** log in with the email/password you created in Supabase.
- **Demo mode:** passcode **`baba123`** (change `DEMO_PASSCODE` in `config.js`).

Three tabs:
- **📦 Products** — add/edit/delete, **upload real photos**, set price/MRP/stock/sizes/colours.
- **🧾 Orders** — see every order (new ones appear **in real-time**), change status,
  and **assign a delivery partner** (opens WhatsApp pre-filled with the address & items).
- **🛵 Delivery Partners** — add your delivery people now or in the future. Once added,
  one click assigns an order to them and messages them everything they need.

---

## 🎟️ Demo coupons
`BABA10` (10% off) · `FLAT200` (₹200 off over ₹1499) · `WELCOME15` (15% off over ₹2000)

---

## 📁 Structure
```
assets/
├── css/styles.css
└── js/
    ├── config.js    # ← your Supabase keys + WhatsApp settings
    ├── data.js      # sample products, categories, coupons
    ├── backend.js   # Supabase / localStorage data layer + WhatsApp
    ├── store.js     # in-memory cache + cart/wishlist
    ├── shoe3d.js    # 3D sneaker (Three.js)
    ├── ui.js        # header, footer, cart drawer, toasts
    ├── pages.js     # home, shop, product, cart, checkout…
    ├── admin.js     # store manager (products / orders / partners)
    └── app.js       # router + bootstrap (hydrate + realtime)
supabase-setup.sql   # run once in Supabase SQL editor
```

## 🔒 Security notes
- The `anon` key is safe to ship in the frontend — access is controlled by Row Level
  Security (set up by `supabase-setup.sql`): visitors can only view products and place
  orders; only your logged-in owner account can manage products/orders/partners.
- No real payments are processed; no card data is ever stored.

Made with ❤️ for BABA FOOTWEAR.
