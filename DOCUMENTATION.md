# 📖 BABA FOOTWEAR — Complete Technical Documentation

> **Author:** RishiPlaysCodes  
> **Project:** BABA FOOTWEAR — 3D E-Commerce Footwear Website  
> **Live URL:** https://rishiplayscodes.github.io/SHOES/  
> **Repo:** https://github.com/RishiPlaysCodes/SHOES  

---

## 📋 TABLE OF CONTENTS

1. [Project Overview](#1-project-overview)
2. [All Features (Complete List)](#2-all-features)
3. [Technology Stack](#3-technology-stack)
4. [Architecture & How It Works](#4-architecture)
5. [File Structure](#5-file-structure)
6. [Code Explanation — File by File, Line by Line](#6-code-explanation)
   - 6.1 [index.html](#61-indexhtml)
   - 6.2 [config.js](#62-configjs)
   - 6.3 [data.js](#63-datajs)
   - 6.4 [backend.js](#64-backendjs)
   - 6.5 [store.js](#65-storejs)
   - 6.6 [ui.js](#66-uijs)
   - 6.7 [shoe3d.js](#67-shoe3djs)
   - 6.8 [pages.js](#68-pagesjs)
   - 6.9 [admin.js](#69-adminjs)
   - 6.10 [app.js](#610-appjs)
   - 6.11 [styles.css](#611-stylescss)
   - 6.12 [supabase-setup.sql](#612-supabase-setupsql)
7. [Security](#7-security)
8. [Deployment](#8-deployment)
9. [How to Extend](#9-how-to-extend)

---


## 1. PROJECT OVERVIEW

BABA FOOTWEAR is a **fully functional, production-ready 3D e-commerce website** for a footwear shop. It lets customers:
- Browse shoes in an **interactive 3D viewer** (rotate, zoom, recolour)
- Filter/search/sort products by category, price, rating
- Add to cart, wishlist, and checkout with full validation
- Get order confirmation with order tracking ID

And lets the **shop owner**:
- Add/edit/delete products with **real photo uploads**
- See orders **in real-time** as they come in
- Get **WhatsApp notifications** on every new order
- Assign **delivery partners** and WhatsApp them the full order details
- Manage delivery partners (add/remove/deactivate)

The site works in **two modes**:
- **Demo mode** (default): Uses browser localStorage. No setup needed. Great for testing.
- **Live mode**: Connect free Supabase backend. Data is shared across all visitors. Real-time. Cloud storage.

---

## 2. ALL FEATURES

### Customer-Facing Features:
| # | Feature | Description |
|---|---------|-------------|
| 1 | **3D Product Viewer** | Every shoe renders as a real 3D model using Three.js. Customers can drag to rotate, scroll to zoom, and recolour the shoe using preset colour palettes. |
| 2 | **Home Page** | Hero section with 3D viewer, announcement bar, category cards, best sellers grid, new arrivals, feature badges (free shipping, returns, etc.) |
| 3 | **Shop Page** | Full product grid with: category filter chips, sidebar radio filters, price range slider, sort dropdown (featured/price/rating/discount), search, product count |
| 4 | **Product Detail Page (PDP)** | Breadcrumb, large 3D viewer with "Colour Studio" presets, size selector, colour swatches, quantity picker, Add to Cart, Buy Now, Wishlist, ratings, features accordion, delivery info, related products |
| 5 | **Cart Drawer** | Slide-in cart panel from right side. Shows items with thumbnails, size/colour, quantity +/- buttons, line totals, subtotal, shipping calc, checkout/view cart buttons |
| 6 | **Cart Page** | Full page cart with all items, quantity controls, order summary sidebar, shipping calc, "continue shopping" link |
| 7 | **Wishlist** | Saves favourite products (heart icon). Persistent in browser. Full wishlist page with product cards |
| 8 | **Checkout** | Multi-section form: Contact (name, phone, email), Address (line, city, state, pincode, landmark), Payment (UPI/Card/COD). Full validation with error messages. Coupon code support |
| 9 | **Coupon System** | 3 demo coupons: BABA10 (10% off), FLAT200 (₹200 off >₹1499), WELCOME15 (15% off >₹2000). Applied in real-time with discount shown in summary |
| 10 | **Order Confirmation** | After successful order: confirmation page with order ID, items summary, total, delivery address, estimated delivery |
| 11 | **Responsive Design** | Works on mobile (320px+), tablet, and desktop. Grid collapses, hamburger menu, sticky filters become scrollable |
| 12 | **Toast Notifications** | Bottom-center popups for cart add, wishlist toggle, errors, coupon applied, etc. Auto-dismiss after 3 seconds |
| 13 | **Search** | Header search bar. Filters products by name, brand, category. Updates URL for shareable search results |
| 14 | **Announcement Bar** | Top strip with scrolling offers (free delivery, returns, secure checkout) |
| 15 | **Footer** | 4-column footer: About/socials, Shop links, Help links, Newsletter subscribe form |

### Owner/Admin Features:
| # | Feature | Description |
|---|---------|-------------|
| 16 | **Admin Login Gate** | Password-protected (demo: passcode, live: Supabase email/password). Prevents unauthorized access |
| 17 | **Dashboard Stats** | Shows: total products, total orders, revenue, wishlisted count, pending orders |
| 18 | **Products Tab** | Full CRUD: Add new product, edit existing, delete. Table view with image/name/category/price/stock. Photo upload (file or URL) |
| 19 | **Orders Tab** | All orders with customer details, items, address, total, payment method. Change status (new→confirmed→packed→shipped→delivered). Assign delivery partner with one click |
| 20 | **Delivery Partners Tab** | Add/edit/remove delivery people. Name, WhatsApp number, area, active status |
| 21 | **Assign & WhatsApp** | Select a partner for an order → opens WhatsApp with pre-filled message containing full order details (customer, address, items, total) |
| 22 | **Owner WhatsApp Alert** | When any customer places an order, owner gets a WhatsApp message with all details (via free CallMeBot API) |
| 23 | **Real-time Orders** | In live mode (Supabase), new orders appear instantly in the admin dashboard without refreshing |
| 24 | **Image Upload** | In live mode: photos go to Supabase Storage (cloud CDN). In demo mode: stored as base64 in localStorage |
| 25 | **Reset to Samples** | One-click reset all products back to the 12 demo samples |

### Technical Features:
| # | Feature | Description |
|---|---------|-------------|
| 26 | **Zero Build** | No webpack, no npm, no compilation. Pure HTML/CSS/JS. Works by opening index.html directly |
| 27 | **Hash Router (SPA)** | Single-page app with hash-based routing (#/shop, #/product/id, etc.). No server config needed |
| 28 | **3D Viewer Disposal** | When navigating away from a 3D page, the Three.js scene/renderer/textures are properly cleaned up to prevent memory leaks |
| 29 | **Graceful Fallback** | If Three.js CDN fails to load (offline), shows an emoji fallback instead of crashing |
| 30 | **LocalStorage Persistence** | Cart, wishlist, and product data survive page refreshes |
| 31 | **Hydrated Cache** | On load, shows cached data instantly, then fetches fresh from backend in background. No loading spinners for repeat visits |
| 32 | **Event System** | Store emits 'baba:change' events. UI components listen and re-render automatically (header badges, cart drawer, admin tables) |
| 33 | **XSS Protection** | All user input is HTML-escaped before rendering. No innerHTML with raw user data |
| 34 | **Input Validation** | Checkout validates: name (letters only), phone (10-digit starting 6-9), email (RFC format), address (min 6 chars), pincode (6 digits), card (16 digits), expiry (MM/YY), CVV (3-4 digits) |
| 35 | **URL State Sync** | Shop filters are reflected in the URL hash params. Shareable filtered views |
| 36 | **Keyboard Shortcuts** | Escape key closes cart drawer, modals, and mobile nav |
| 37 | **ARIA Labels** | Accessible buttons, landmarks, and live regions for screen readers |

---


## 3. TECHNOLOGY STACK

| Technology | Role | Why Chosen |
|-----------|------|------------|
| **HTML5** | Page structure | Universal, no build needed, semantic markup |
| **CSS3** (Custom Properties/Grid/Flexbox) | Styling + responsive layout | Modern, no framework overhead, CSS variables for theming |
| **Vanilla JavaScript (ES6+)** | All logic, routing, UI rendering | Zero dependencies for core functionality, fast, no build step |
| **Three.js r128** (via CDN) | 3D product rendering | Industry-standard WebGL library. Procedural model = no external .glb files needed |
| **OrbitControls** (Three.js addon) | 3D viewer interaction | Drag-to-rotate, scroll-to-zoom with damping and auto-rotate |
| **Supabase** (optional, via CDN) | Backend: database, auth, storage, realtime | Free tier (50K MAU), PostgreSQL, instant REST API, realtime subscriptions, file storage |
| **CallMeBot API** | WhatsApp notifications | Free personal-use API for WhatsApp messages. No server needed |
| **GitHub Pages** | Hosting | Free static hosting with HTTPS, auto-deploy from repo |
| **GitHub Actions** | CI/CD auto-deploy | Triggers on every push to main, deploys to Pages |

### Design Decisions:
- **No React/Vue/Angular** — zero build step means anyone can edit and host without npm/node knowledge
- **Global `BABA` namespace** — all modules attach to `window.BABA` to avoid polluting global scope while staying simple
- **Hash routing (`#/path`)** — works on any static host without server rewrites (GitHub Pages, Netlify, file://)
- **Procedural 3D model** — no external .glb/.obj files to download. The shoe is built from code (shapes + extrusion). Works offline once Three.js is cached
- **localStorage as cache mirror** — even when connected to Supabase, a local copy is kept for instant first paint on return visits
- **Optimistic UI updates** — when admin saves a product, UI updates instantly, then backend call happens in background. If it fails, UI rolls back

---

## 4. ARCHITECTURE

```
┌──────────────────────────────────────────────────────┐
│                    BROWSER (Client)                    │
├──────────────────────────────────────────────────────┤
│  index.html (shell: header, footer, app mount, CDNs) │
│                                                       │
│  ┌─── config.js ───┐  (Supabase keys, WhatsApp)     │
│  ┌─── data.js ─────┐  (sample products, categories)  │
│  ┌─── backend.js ──┐  (Supabase OR localStorage)     │
│  ┌─── store.js ────┐  (in-memory cache + events)     │
│  ┌─── ui.js ───────┐  (header, footer, drawer, toast)│
│  ┌─── shoe3d.js ───┐  (Three.js 3D shoe builder)     │
│  ┌─── pages.js ────┐  (home, shop, product, etc.)    │
│  ┌─── admin.js ────┐  (store manager dashboard)      │
│  ┌─── app.js ──────┐  (router + bootstrap)           │
│  ┌─── styles.css ──┐  (full design system)           │
├──────────────────────────────────────────────────────┤
│                 Load Order (important!)                │
│  Three.js CDN → Supabase CDN → data → config →       │
│  backend → store → ui → shoe3d → pages → admin → app │
└──────────────────────────────────────────────────────┘
         │                              │
         │ (Demo mode: localStorage)    │ (Live mode: Supabase)
         ▼                              ▼
┌─────────────────┐         ┌──────────────────────┐
│ Browser Storage  │         │   Supabase Cloud     │
│ - products       │         │ - PostgreSQL DB      │
│ - orders         │         │ - Storage (images)   │
│ - partners       │         │ - Auth (owner login) │
│ - cart/wishlist  │         │ - Realtime (orders)  │
└─────────────────┘         └──────────────────────┘
                                      │
                                      │ (on new order)
                                      ▼
                            ┌──────────────────┐
                            │ CallMeBot API    │
                            │ → Owner WhatsApp │
                            └──────────────────┘
```

### Data Flow:
1. **Page Load** → `app.js init()` → render from cache (instant) → `hydrate()` fetches fresh data from backend → re-render
2. **Customer buys** → checkout validation → `Store.placeOrder()` → `Backend.createOrder()` → saves to DB → `notifyOwner()` → WhatsApp alert
3. **Admin opens dashboard** → `Backend.subscribeOrders()` starts realtime listener → new orders appear live
4. **Admin assigns delivery** → `Store.updateOrder()` → `Backend.partnerWhatsAppLink()` → opens `wa.me/` with pre-filled message

---

## 5. FILE STRUCTURE

```
SHOES/
├── index.html                 # App shell — loads all CDNs and scripts
├── DOCUMENTATION.md           # This file
├── README.md                  # Quick setup guide
├── supabase-setup.sql         # Database schema (run once in Supabase)
├── .gitignore                 # Ignores node_modules, .DS_Store, logs
├── .github/
│   └── workflows/
│       └── static.yml         # GitHub Actions: auto-deploy to Pages
└── assets/
    ├── css/
    │   └── styles.css         # Complete design system (500+ lines)
    └── js/
        ├── config.js          # Configuration (Supabase keys, WhatsApp)
        ├── data.js            # Sample products, categories, coupons
        ├── backend.js         # Data layer (Supabase + localStorage)
        ├── store.js           # State management (cache + events)
        ├── ui.js              # Shared UI components
        ├── shoe3d.js          # 3D procedural sneaker builder
        ├── pages.js           # All page views (home/shop/product/etc)
        ├── admin.js           # Store manager panel
        └── app.js             # Router + app bootstrap
```

---


## 6. CODE EXPLANATION

### 6.1 index.html

The **app shell** — the only HTML file. Everything else is rendered by JavaScript.

```
Line 1:   <!DOCTYPE html>          → Declares HTML5 document type
Line 2:   <html lang="en">         → Root element, English language for accessibility
Line 3:   <head>                    → Metadata section starts
Line 4:   <meta charset="UTF-8">   → Character encoding (supports Hindi, emojis, etc.)
Line 5:   <meta name="viewport"..> → Makes site responsive on mobile (scales to screen width)
Line 6:   <meta name="description" → SEO: tells Google what the site is about
Line 7:   <meta name="theme-color" → Mobile browser's address bar colour (dark theme)
Line 8:   <title>                   → Browser tab title
Line 10:  <link rel="icon"..>      → Favicon (shoe emoji as SVG — no external file needed)
Line 11-12: preconnect             → Tells browser to pre-establish connection to Google Fonts (faster load)
Line 13:  Google Fonts link         → Loads "Outfit" (body) and "Sora" (headings) fonts
Line 14:  stylesheet link           → Loads our CSS design system
```

**Body structure:**
```
- .announce         → Top announcement bar ("Free delivery over ₹999...")
- #site-header      → Empty header shell (rendered by ui.js)
- #app              → Main content area (router renders pages here)
- #site-footer      → Empty footer shell (rendered by ui.js)
- #drawer-overlay   → Dark overlay behind cart drawer
- #cart-drawer      → Slide-in cart panel
- #toast-host       → Container for toast notifications
- #modal-host       → Container for modal dialogs (product form, confirmations)
```

**Scripts (loaded in strict order):**
```
1. three.min.js        → Three.js library (3D rendering engine)
2. OrbitControls.js    → Three.js addon for drag/zoom controls
3. @supabase/supabase-js → Supabase client library (database/auth/storage)
4. data.js             → Sample products (MUST load before backend/store)
5. config.js           → User's Supabase keys (MUST load before backend)
6. backend.js          → Data layer (needs config.js loaded first)
7. store.js            → State cache (needs backend.js loaded first)
8. ui.js               → UI helpers (needs store.js for cart count, etc.)
9. shoe3d.js           → 3D viewer (needs Three.js loaded first)
10. pages.js           → Page views (needs ui.js + store.js)
11. admin.js           → Admin panel (needs pages.js patterns)
12. app.js             → Router (needs all above) — triggers init on DOMContentLoaded
```

---

### 6.2 config.js

**Purpose:** Single file the shop owner edits to connect their backend and notifications.

```javascript
window.BABA = window.BABA || {};   // Create global namespace if it doesn't exist

BABA.CONFIG = {
  SUPABASE_URL: 'YOUR_SUPABASE_URL',           // Project URL from Supabase dashboard
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY', // Public anonymous key (safe for frontend)
  ADMIN_EMAIL: '',                              // Shown as hint on login screen
  DEMO_PASSCODE: 'baba123',                    // Used only in demo mode (no Supabase)
  OWNER_WHATSAPP: '',                           // Owner's WhatsApp (919812345678 format)
  CALLMEBOT_APIKEY: '',                         // Free API key from CallMeBot service
  STORE_NAME: 'BABA FOOTWEAR',                 // Used in WhatsApp messages
  CURRENCY: '₹',                               // Currency symbol for formatting
};

// Helper: returns true only if real Supabase keys have been filled in
BABA.isBackendConfigured = function() { ... };

// Helper: returns true only if WhatsApp alerting is configured
BABA.isWhatsAppConfigured = function() { ... };
```

**Key concept:** The site detects `'YOUR_SUPABASE_URL'` as a placeholder and stays in demo mode. Only when you paste real URLs does it switch to live mode.

---

### 6.3 data.js

**Purpose:** Defines the sample product catalogue (12 shoes), categories, colour presets, coupons, and shipping rules. This is the DEFAULT data — the admin panel can override it.

```javascript
BABA.CATEGORIES = [...]  // 6 categories: sneakers, formal, sports, sandals, boots, kids
                          // Each has: id, name, icon (emoji)

BABA.COLOR_PRESETS = [...] // 6 colour palettes for the 3D "Colour Studio"
                            // Each has: name, body colour, sole colour, accent colour

BABA.DEFAULT_PRODUCTS = [...] // 12 sample products (2 per category)
```

**Product object structure:**
```javascript
{
  id: 'sk-001',              // Unique identifier (used in URLs)
  name: 'Velocity Runner Pro', // Display name
  category: 'sneakers',      // Must match a CATEGORIES.id
  brand: 'BABA Active',      // Shown as subtitle
  price: 2499,               // Selling price in ₹ (no decimals)
  mrp: 3999,                 // Maximum retail price (crossed out)
  rating: 4.7,               // 0-5 star rating
  reviews: 214,              // Number of reviews
  badge: 'hot',              // 'hot'|'new'|'sale'|'' — shown as coloured pill
  stock: 40,                 // Available quantity
  emoji: '👟',              // Fallback when no image
  image: '',                 // URL or base64 of product photo
  colors: ['#e2502b',...],   // 3 hex colours for the 3D model + swatches
  sizes: ['UK 6',...,'UK 11'], // Available sizes
  soldOut: [],               // Sizes that are out of stock
  desc: '...',               // Product description paragraph
  features: ['...',...]      // Bullet-point features list
}
```

**Coupons:**
```javascript
BABA.COUPONS = {
  'BABA10':    { type:'pct', value:10, min:0, label:'10% off' },
  'FLAT200':   { type:'flat', value:200, min:1499, label:'₹200 off over ₹1499' },
  'WELCOME15': { type:'pct', value:15, min:2000, label:'15% off over ₹2000' },
};
// type:'pct' = percentage off; type:'flat' = fixed amount off
// min = minimum cart value required to use the coupon
```

**Shipping:**
```javascript
BABA.SHIPPING = { free_over: 999, flat: 79 };
// Free shipping if cart >= ₹999, else flat ₹79 charge
```

---


### 6.4 backend.js

**Purpose:** The "brain" that talks to either Supabase (cloud) or localStorage (browser). Every other file calls Backend — never touches localStorage or Supabase directly.

**Mode detection:**
```javascript
const CONNECTED = BABA.isBackendConfigured() && typeof window.supabase !== 'undefined';
// True only if: config has real keys AND supabase library loaded from CDN
let sb = null;
if (CONNECTED) sb = window.supabase.createClient(url, key);
const LIVE = !!sb;  // Exported so other code can check the mode
```

**Product functions:**
```javascript
fetchProducts()     → LIVE: SELECT * FROM products (Supabase REST)
                    → DEMO: read from localStorage
saveProduct(p)      → LIVE: UPSERT into products table
                    → DEMO: save to localStorage array
removeProduct(id)   → LIVE: DELETE FROM products WHERE id=...
                    → DEMO: filter out from localStorage
resetProducts()     → LIVE: delete all, then insert DEFAULT_PRODUCTS
                    → DEMO: overwrite localStorage with defaults
uploadImage(file)   → LIVE: upload to Supabase Storage 'product-images' bucket
                          returns public CDN URL
                    → DEMO: FileReader → base64 data URL (stays in browser)
```

**Order functions:**
```javascript
createOrder(order)  → LIVE: INSERT into orders table + notifyOwner()
                    → DEMO: push to localStorage + notifyOwner()
fetchOrders()       → LIVE: SELECT * FROM orders ORDER BY created_at DESC
                    → DEMO: read from localStorage
updateOrder(id, {}) → LIVE: UPDATE orders SET ... WHERE id=...
                    → DEMO: modify localStorage
subscribeOrders(cb) → LIVE: Supabase realtime channel on 'orders' table INSERT
                          calls cb(newRow) when a new order appears
                    → DEMO: returns no-op (realtime not possible without backend)
```

**Delivery partner functions:**
```javascript
fetchPartners()     → Similar pattern: Supabase SELECT or localStorage read
savePartner(p)      → Supabase UPSERT or localStorage push
removePartner(id)   → Supabase DELETE or localStorage filter
```

**Auth functions:**
```javascript
signIn(email, pass) → LIVE: supabase.auth.signInWithPassword()
                    → DEMO: check if pass === DEMO_PASSCODE
signOut()           → LIVE: supabase.auth.signOut()
                    → DEMO: set localStorage admin = false
isAdmin()           → LIVE: check supabase.auth.getSession()
                    → DEMO: read localStorage admin flag
```

**WhatsApp functions:**
```javascript
notifyOwner(order)
  → Builds a text message with order details (customer, items, total, address)
  → Sends via CallMeBot API: GET request through an <img> tag (avoids CORS)
  → Fire-and-forget: doesn't block or fail if it doesn't work

partnerWhatsAppLink(partner, order)
  → Returns a wa.me URL: "https://wa.me/919812345678?text=<encoded message>"
  → When opened, WhatsApp opens with the partner's chat + pre-filled delivery details
```

**Why `<img>` tag for CallMeBot?**
- Browser CORS blocks fetch/XMLHttpRequest to CallMeBot's domain
- `<img src="url">` doesn't have CORS restrictions (it's just loading an "image")
- CallMeBot returns a 200 response which triggers the send. The "image" fails to render but that's fine — we don't show it

---

### 6.5 store.js

**Purpose:** In-memory cache + event system. Provides **synchronous** getters (fast for UI rendering) while **async** writes go to the Backend in the background.

**Core pattern:**
```javascript
const cache = {
  products: [...],   // Loaded from localStorage mirror on init
  orders: [...],
  partners: [...],
};
```

**Event system:**
```javascript
const emitter = new EventTarget();
function emit(detail) { emitter.dispatchEvent(new CustomEvent('baba:change', {detail})); }

// UI code subscribes:
Store.on(fn)  → calls fn whenever data changes
              → returns an unsubscribe function
```

**hydrate() — the core lifecycle method:**
```javascript
async function hydrate() {
  // Pull fresh data from backend (Supabase or localStorage)
  const [products, orders, partners] = await Promise.all([
    Backend.fetchProducts(), Backend.fetchOrders(), Backend.fetchPartners()
  ]);
  cache.products = products;
  cache.orders = orders;
  cache.partners = partners;
  emit({ type: 'hydrate' });  // UI re-renders with fresh data
}
```

**Cart (always local — per-visitor, not shared):**
```javascript
cartKey(item)  → "productId__size__colour" — unique key per variant
addToCart()    → Find existing by key, increment qty (max 10) or push new
updateQty()    → Change quantity, remove if 0
cartDetailed() → Enriches cart items with product data + calculates lineTotal
cartSubtotal() → Sum of all line totals
```

**Optimistic writes pattern (used for products/orders):**
```javascript
async function upsertProduct(prod) {
  // 1. Update cache immediately (UI reflects change instantly)
  cache.products[idx] = prod;
  emit({ type: 'products' });
  // 2. Persist to backend in background
  try { await Backend.saveProduct(prod); }
  catch (e) { /* show error toast, refresh from backend */ }
}
```

---

### 6.6 ui.js

**Purpose:** Shared UI components used across all pages. Provides rendering functions for the header, footer, cart drawer, toasts, modals, and utility functions.

**Utility functions:**
```javascript
money(n)      → Formats number as ₹ with Indian locale (₹2,499)
esc(s)        → HTML-escapes a string (prevents XSS attacks)
               → Replaces & < > " ' with HTML entities
discount(p)   → Calculates % discount from price vs mrp
stars(r)      → Returns star string like "★★★★⯪☆" for 4.5 rating
media(p)      → Returns <img> tag if product has image, else emoji fallback
               → Includes onerror handler: if image fails, shows emoji
```

**Toast system:**
```javascript
toast(msg, kind)  → Creates a notification popup at bottom-center
  kind = 'ok'  → green border, ✅ icon
  kind = 'err' → red border, ⚠️ icon
  kind = ''    → neutral, 🛈 icon
  Auto-removes after 3 seconds with fade-out animation
```

**Header rendering:**
```javascript
renderHeader()  → Builds the full header with:
  - Brand logo + name
  - Navigation links (Home, Shop, Sneakers, Sports, About)
  - Active state detection (current route highlighted in gold)
  - Search form
  - Wishlist button (with count badge)
  - Cart button (with count badge)
  - Admin gear icon
  - Hamburger menu (visible only on mobile)
```

**Cart drawer:**
```javascript
openCart()   → Renders cart items, shows drawer + overlay, locks body scroll
closeCart()  → Hides drawer + overlay, unlocks scroll
renderCart() → Builds mini-items list with thumbnails, +/- qty, remove, totals
cartQty()    → Updates item quantity (delegates to Store.updateQty)
cartRemove() → Removes item from cart + shows toast
```

**Product card (reusable):**
```javascript
productCard(p) → Returns full HTML for a product card including:
  - Image/emoji with hover scale animation
  - Badge pills (New/Hot/Sale with %)
  - Wishlist heart button (filled if wishlisted)
  - Category label, title, star rating
  - Price (current + crossed-out MRP)
  - Quick-add "+" button
  - Full-card clickable link to product page
```

**Auto-refresh pattern:**
```javascript
Store.on(() => {
  renderHeader();  // Badges always reflect latest cart/wishlist count
  if (drawer is open) renderCart();  // Drawer stays in sync
});
```

---


### 6.7 shoe3d.js

**Purpose:** Builds an interactive 3D sneaker model entirely from code (procedural geometry). No external model files needed.

**How a 3D shoe is built procedurally:**
```javascript
sneakerProfile()  → Defines the shoe's side silhouette as a 2D Shape
                    Uses quadratic Bezier curves for natural shoe curves:
                    toe → vamp → ankle → collar → heel → back to toe

soleProfile()     → Defines the sole's side silhouette (slightly wider/longer)
                    Another 2D shape with curves

extrude(shape, depth, bevel)
  → Takes a 2D shape and "pushes" it into 3D (like a cookie cutter)
  → bevel rounds the edges for a realistic soft look
  → curveSegments: 24 (smooth curves, not jagged)
```

**buildShoe(colors) — assembles all parts:**
```javascript
Parts created:
1. Upper (body)    → Extruded sneaker profile. Main body colour
2. Sole (midsole)  → Extruded sole profile. Sole colour
3. Outsole strip   → Thin dark strip underneath
4. Toe cap         → Sphere, squished, accent colour
5. Heel counter    → Sphere at back, accent colour
6. Tongue          → Box geometry, tilted forward
7. Laces           → 4 cylinder bars crossing the tongue area
8. Side stripes    → Torus (ring shape) bent like a swoosh, both sides
9. Ankle collar    → Dark torus around the opening

Each part is positioned (x,y,z) and scaled to fit together.
Materials use MeshStandardMaterial (responds to lighting realistically):
  - roughness: how shiny (0=mirror, 1=matte)
  - metalness: metal-like reflections
```

**mount(container, opts) — creates the full 3D scene:**
```javascript
Scene setup:
  - PerspectiveCamera at 38° FOV, positioned at (4.2, 2.4, 5.2)
  - WebGLRenderer with antialiasing, alpha (transparent background), sRGB encoding
  - Shadow mapping enabled (PCFSoft for smooth shadows)

Lighting (5 lights for realistic look):
  1. AmbientLight (0.55 intensity)  → base illumination everywhere
  2. DirectionalLight "key" (1.15)  → main shadow-casting light from upper-right
  3. DirectionalLight "fill" (0.5)  → warm fill from left (reduces harsh shadows)
  4. PointLight "rim" (0.7)         → orange rim light for edge glow
  5. PointLight "rim2" (0.4)        → blue cool accent from behind

Ground:
  - CircleGeometry with ShadowMaterial (only shows received shadows, not visible itself)
  - Subtle gold glow disc underneath for premium feel

OrbitControls:
  - enableDamping: smooth stop after dragging (not abrupt)
  - enablePan: false (can't move sideways, only rotate)
  - minDistance/maxDistance: zoom limits
  - autoRotate: true (shoe slowly spins when not touched)
  - autoRotateSpeed: 1.6 (gentle, not dizzy)
  - Pauses rotation on touch, resumes after 2.5s idle

Animation loop:
  requestAnimationFrame → controls.update() → render scene → repeat
  Clean disposal on page change (prevents memory leaks)
```

**setColors(newColors):**
```javascript
// Dynamically changes the shoe's colours without rebuilding
shoe.userData.setColors({ body: '#2b3a8f', sole: '#f2f2f2', accent: '#f5b544' });
// Updates material.color on the stored references — instant visual change
```

**Graceful fallback:**
```javascript
if (!hasThree) {
  // Three.js didn't load (no internet for CDN)
  // Show a large emoji + message instead of crashing
  container.innerHTML = '<div>👟</div><div>3D viewer needs internet</div>';
  return { setColors(){}, resize(){}, dispose(){} };  // no-op API
}
```

---

### 6.8 pages.js

**Purpose:** All customer-facing page views. Each function returns `{ html, mount? }`. The `html` is injected into `#app`, then `mount()` runs for dynamic setup (3D viewers, event listeners).

**home():**
```
Renders:
- Hero section: eyebrow badge, h1 with gradient text, lead paragraph, CTA buttons, stats
- 3D viewer container (#hero-3d) — mount() initialises Three.js scene here
- Features bar (4 cards: shipping, returns, security, quality)
- Category cards (6, linked to /shop?cat=...)
- Best sellers grid (top 4 "hot" badge products)
- New arrivals grid (top 4 "new" badge products)
- CTA banner about 3D viewing

mount() → Creates 3D viewer in #hero-3d with first product's colours
        → Returns dispose function (cleanup on route change)
```

**shop(params):**
```
URL params supported: ?cat=sneakers&sort=low&max=3000&q=runner

Renders:
- Breadcrumb navigation
- Category chip buttons (clickable filter pills)
- Sidebar filters: category radios, price range slider
- Toolbar: product count, sort dropdown
- Product grid (#shop-grid)

Internal state: { cat, sort, maxPrice, q }
computeList() → filters products by category/search/price → sorts → returns array
renderResults() → takes the list and renders product cards into #shop-grid

Filter updates:
  _shopSet(key, val) → updates state, re-renders results, syncs URL hash
  _shopReset() → navigates to #/shop (clears all filters)
```

**product(params):**
```
params.id = product ID from URL

Renders:
- Breadcrumb
- 2-column layout: 3D viewer (left/top) + info (right/bottom)
- Colour Studio swatches (preset palettes)
- Product info: brand, name, rating, price/discount, description
- Colour swatches (product's own colours)
- Size buttons (with sold-out disabled state)
- Quantity picker (+/-)
- Action buttons: Add to Cart, Buy Now, Wishlist heart
- Delivery info badges
- Accordion: Features, Delivery & Returns, Care Guide
- Related products (same category, excluding current)

mount() → Creates 3D viewer with product's colours
        → Returns dispose function

Interaction handlers:
  _pdpSize(s, btn)     → Sets selected size, highlights button
  _pdpColor(c, sw)     → Sets selected colour, updates 3D body
  _pdpPreset(palette)  → Applies full colour palette to 3D model
  _pdpQty(delta)       → Increments/decrements quantity (1-10)
  _pdpAdd(silent)      → Validates size selected → addToCart → opens drawer
  _pdpBuy()            → Add to cart silently → navigate to checkout
  _pdpWish(btn)        → Toggles wishlist + updates heart icon
  _acc(head)           → Toggles accordion open/close
```

**checkout():**
```
Renders checkout ONLY if cart has items (else shows empty state).

3-section form:
1. Contact Details (name, phone, email)
2. Delivery Address (address, city, state, pincode, landmark)
3. Payment Method (UPI/Card/COD radio buttons)
   - Card fields (card number, expiry, CVV) shown only when Card selected

Order summary sidebar:
- Mini items list
- Coupon input + Apply button
- Subtotal, discount, shipping, total

Validation (_placeOrder):
  name:    letters/spaces, 2-49 chars
  phone:   starts with 6-9, exactly 10 digits
  email:   standard email regex
  address: min 6 characters
  city:    min 2 characters
  state:   min 2 characters
  pincode: exactly 6 digits
  card:    4 groups of 4 digits (only if Card payment)
  exp:     MM/YY format
  cvv:     3-4 digits

On success:
  → Creates order object with all details
  → Calls Store.placeOrder() (async — saves to backend + WhatsApp)
  → Shows loading state on button
  → Navigates to #/order/<id> on success
  → Shows error toast if save fails
```

**cart(), wishlist(), about(), orderConfirm(), notFound():**
- Standard view functions returning HTML
- Cart page re-renders on Store changes (live update)
- 404 page for invalid routes

---


### 6.9 admin.js

**Purpose:** The store owner's management panel. Tabs for Products, Orders, and Delivery Partners.

**page() entry point:**
```javascript
// Returns HTML with a loading spinner, then mount() checks auth asynchronously
mount() → calls renderRoot()
        → subscribes to Store changes (live refresh when orders come in)
        → returns cleanup function (unsubscribes on route change)
```

**Auth flow:**
```
1. renderRoot() calls Store.isAdmin() (async)
2. If NOT admin → shows gateHTML() (login form)
3. LIVE mode: email + password fields (Supabase auth)
   DEMO mode: just passcode field
4. _login() → Store.login(email, pass)
   → success: renderRoot() (shows dashboard)
   → failure: shows error message + toast
```

**Dashboard:**
```
- Stats bar: Products count, Orders count (+ pending), Revenue, Partners count
- Tab chips: Products | Orders | Partners
- Tab content area (renders based on state.tab)
```

**Products Tab:**
```
- Add Product button → opens modal form (openForm)
- Reset to Samples button → confirmation modal → resetProducts
- Table: Image | Name/ID | Category | Price/MRP | Stock | Edit/Delete

Product Form Modal:
  Fields: name*, brand, category*, price*, MRP, stock, rating, badge, emoji,
          sizes (comma-separated), 3 colour pickers, description, features (multiline),
          photo upload (file picker OR URL paste)

  _imgFile(input) → reads file, calls Store.uploadImage(file)
    LIVE: uploads to Supabase Storage → gets CDN URL back
    DEMO: converts to base64 data URL
    Shows preview thumbnail

  _save(event) → validates name + price → builds product object → Store.upsertProduct()
    Shows "Saving..." on button during async operation
    Closes modal + toast on success
```

**Orders Tab:**
```
- Table: Order ID/date | Customer/phone | Items/address | Total/payment | Status | Partner
- Status dropdown: new → confirmed → packed → shipped → delivered → cancelled
  _status(id, val) → Store.updateOrder(id, {status: val})
- Partner assignment:
  Dropdown lists all active partners
  "Assign & WhatsApp" button:
    _assign(orderId) →
      1. Gets selected partner from dropdown
      2. Updates order with partner info + sets status to 'confirmed'
      3. Calls Backend.partnerWhatsAppLink(partner, order)
      4. window.open(waLink) → opens WhatsApp with pre-filled message
```

**WhatsApp message format (sent to delivery partner):**
```
📦 *New Delivery Assigned* — BABA FOOTWEAR
Order: BABA12345678
Customer: Rahul Kumar (9876543210)
Items:
• Velocity Runner Pro (UK 9) x1
Total: ₹2,499 [UPI]
Address: 123 Main Road, Delhi, Delhi - 110001 (Near Metro)
```

**Partners Tab:**
```
- Table: Name | WhatsApp | Area | Active/Inactive | Edit/Delete
- Add Partner button → modal form (name, phone, area, active checkbox)
- _savePartner() → validates name + phone (10+ digits) → Store.savePartner()
- Delete → confirmation modal → Store.removePartner()
```

---

### 6.10 app.js

**Purpose:** Hash-based SPA router + application bootstrap.

**parseHash():**
```javascript
// Breaks "#/shop?cat=sneakers&sort=low" into:
// parts = ['shop']
// params = { cat: 'sneakers', sort: 'low' }
```

**resolve(parts, params):**
```javascript
// Maps URL segments to page functions:
''         → Pages.home()
'shop'     → Pages.shop(params)
'product'  → Pages.product({ id: arg })
'cart'     → Pages.cart()
'wishlist' → Pages.wishlist()
'checkout' → Pages.checkout()
'order'    → Pages.orderConfirm({ id: arg })
'about'    → Pages.about()
'admin'    → Admin.page()
*          → Pages.notFound()
```

**render():**
```javascript
function render() {
  // 1. Dispose previous page (3D viewers, listeners)
  if (cleanup) cleanup();
  
  // 2. Parse current URL hash
  const { parts, params } = parseHash();
  
  // 3. Get the matching page view
  const view = resolve(parts, params);
  
  // 4. Inject HTML into #app
  document.getElementById('app').innerHTML = view.html;
  
  // 5. Scroll to top
  window.scrollTo({ top: 0 });
  
  // 6. Refresh header (active nav state)
  UI.renderHeader();
  
  // 7. Run page's mount function (3D setup, listeners, etc.)
  if (view.mount) cleanup = view.mount();
  
  // 8. Close mobile nav if open
  UI.closeMobileNav();
}
```

**init() — app bootstrap:**
```javascript
function init() {
  UI.renderFooter();                    // Static footer (rendered once)
  window.addEventListener('hashchange', render);  // Re-render on URL change
  
  // Keyboard: Escape closes overlays
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart; closeModal; closeMobileNav; }
  });
  
  if (!location.hash) location.hash = '#/';  // Default to home
  render();  // Initial render (instant, from cache)
  
  // Background: pull fresh data from backend
  Store.hydrate().then(() => render());
  
  // Realtime: listen for new orders (live mode only)
  Backend.subscribeOrders((row) => {
    Store.ingestRemoteOrder(row);
    UI.toast('🔔 New order received: ' + row.id, 'ok');
  });
  
  // Console badge showing current mode
  if (Backend.LIVE) console.log('✅ Connected to Supabase');
  else console.log('🟡 Demo mode — add Supabase keys to go live');
}

// Trigger on page load
document.addEventListener('DOMContentLoaded', BABA.App.init);
```

---


### 6.11 styles.css

**Purpose:** Complete design system. Premium dark theme with gold gradient accents. Fully responsive.

**CSS Custom Properties (Design Tokens):**
```css
--bg: #0b0d12          /* Deepest background */
--bg-2: #0f1219        /* Slightly lighter background */
--surface: #141824     /* Card/panel backgrounds */
--surface-2: #1b2130   /* Hover states, secondary surfaces */
--surface-3: #232b3d   /* Active states, tertiary */
--line: rgba(255,255,255,.08)       /* Subtle borders */
--line-strong: rgba(255,255,255,.16) /* Visible borders */
--text: #eef1f7        /* Primary text (off-white) */
--muted: #9aa4b7       /* Secondary text */
--faint: #6b7488       /* Tertiary/disabled text */
--gold: #f5b544        /* Primary brand colour */
--gold-2: #ffcf6b      /* Lighter gold */
--orange: #ff7a45      /* Accent/CTA */
--grad: linear-gradient(135deg, #ffcf6b, #f5b544, #ff7a45)  /* Hero gradient */
--green: #3ecf8e       /* Success states */
--red: #ff5b6a         /* Error/danger states */
--radius: 16px         /* Default border radius */
--shadow: 0 10px 40px rgba(0,0,0,.45)  /* Card shadows */
--font: 'Outfit'       /* Body font */
--display: 'Sora'      /* Heading font */
```

**Component classes:**
```
.btn               → Base button (inline-flex, centered, rounded)
.btn-primary       → Gold gradient, dark text, glowing shadow
.btn-ghost         → Dark background, border
.btn-outline       → Transparent, border only
.btn-block         → Full width
.btn-lg / .btn-sm  → Size variants

.chip              → Category filter pill (rounded, togglable)
.pill              → Badge label (new/sale/hot)

.card              → Product card (hover:translateY, shadow, overflow:hidden)
.card-media        → Aspect-ratio square with radial gradient background
.card-body         → Title, rating, price, footer

.viewer-3d         → 3D container (aspect-ratio 1:1, radial gradient bg, border)
.swatch            → Colour circle (34x34, border, active checkmark)
.size              → Size button (48x48, active = gold gradient)
.qty               → Quantity stepper (border, inline-flex, buttons + number)

.toast             → Notification popup (animated slide-up)
.modal-host        → Full-screen overlay with centered .modal

.form-grid         → 2-column form layout
.field             → Label + input + error message
.field.error       → Red border on invalid input

.admin-table       → Full-width data table (dark header, subtle row borders)
```

**Responsive breakpoints:**
```css
@media (max-width: 1080px)  → 4-col → 3-col, features → 2-col
@media (max-width: 900px)   → Hero stacks vertically, PDP single-column,
                               navigation + search hidden, hamburger shown
@media (max-width: 640px)   → 2-col grids, single-col forms, smaller padding
```

**Animations:**
```css
@keyframes spin     → Loading spinner rotation (360° infinite)
@keyframes toastIn  → Toast slide-up + fade-in
@keyframes sk       → Skeleton loading shimmer (background-position sweep)
```

**Background effect (body):**
```css
body {
  background:
    radial-gradient(at 80% -10%, rgba(255,122,69,.10), transparent),  /* Orange glow top-right */
    radial-gradient(at 0% 0%, rgba(245,181,68,.08), transparent),     /* Gold glow top-left */
    var(--bg);                                                         /* Solid dark base */
}
```

---

### 6.12 supabase-setup.sql

**Purpose:** One SQL script that sets up your entire backend in Supabase. Run it once.

**Tables created:**
```sql
products          → All fields matching the product object structure
                    Primary key: id (text, e.g. "sk-001")
                    JSONB columns for arrays: colors, sizes, sold_out, features

orders            → Stores every customer order
                    Primary key: id (text, e.g. "BABA12345678")
                    JSONB: customer, address, items, totals, partner
                    status: new/confirmed/packed/shipped/delivered/cancelled

delivery_partners → Your delivery people
                    Primary key: UUID (auto-generated)
                    phone: WhatsApp number (text)
                    active: boolean (can be deactivated without deleting)
```

**Row Level Security (RLS) — WHO can do WHAT:**
```sql
-- PRODUCTS:
  SELECT → anyone (visitors can browse)
  INSERT/UPDATE/DELETE → only authenticated users (the owner)

-- ORDERS:
  INSERT → anyone (customers can place orders)
  SELECT/UPDATE/DELETE → only authenticated users (owner sees orders)

-- DELIVERY PARTNERS:
  ALL → only authenticated users (owner manages partners)
```

**This means:**
- A random visitor can see products and place an order — that's it
- They CANNOT see other people's orders, or delete products
- Only the owner (logged in with email/password) can manage everything

**Realtime:**
```sql
alter publication supabase_realtime add table public.orders;
-- This tells Supabase to broadcast INSERT events on the orders table
-- The admin dashboard subscribes and gets live notifications
```

**Storage bucket:**
```sql
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true);
-- 'public' = true means anyone can VIEW images via CDN URL
-- But only authenticated owner can UPLOAD (controlled by storage policies)
```

---

## 7. SECURITY

| Threat | Protection |
|--------|-----------|
| **XSS (code injection)** | All user input is escaped with `esc()` before rendering in HTML. Never uses raw `innerHTML` with user data |
| **Unauthorized admin access** | Demo: passcode gate. Live: Supabase auth (email/password + JWT). RLS prevents API abuse |
| **Data manipulation** | Row Level Security: visitors can only SELECT products + INSERT orders. Nothing else |
| **Image upload abuse** | 3MB limit enforced client-side. Supabase Storage has its own limits. Only authenticated users can upload |
| **Payment data theft** | NO real payments processed. No card data stored anywhere. UPI/Card selection is demo-only |
| **CORS / API abuse** | Supabase anon key is rate-limited by Supabase. RLS prevents data access even with the key |
| **Delivery partner data** | Only accessible to authenticated admin. Regular visitors cannot see partner info |

---

## 8. DEPLOYMENT

The site is deployed at: **https://rishiplayscodes.github.io/SHOES/**

**How it works:**
1. Code is pushed to `main` branch on GitHub
2. GitHub Actions workflow (`static.yml`) triggers automatically
3. Workflow: checkout code → upload as artifact → deploy to GitHub Pages
4. Site is live in ~60 seconds with free HTTPS

**To re-deploy:** Just push any change to `main`. Auto-deploys.

**Custom domain (optional, future):**
- Buy a domain (₹700-1000/year from GoDaddy/Namecheap)
- In GitHub: Settings → Pages → Custom domain → enter your domain
- In domain provider: add CNAME record pointing to `rishiplayscodes.github.io`
- Free HTTPS auto-enabled

---

## 9. HOW TO EXTEND

| Want to add... | How |
|---------------|-----|
| More products | Admin panel → Add Product (or edit data.js for defaults) |
| Multiple photos per product | Add a `gallery: []` field, update PDP to show a carousel |
| Customer accounts | Enable Supabase Auth for customers, add login/register pages |
| Order tracking page | Add `#/track` route, let customers enter order ID to see status |
| Payment gateway (real) | Integrate Razorpay/Stripe JS SDK in checkout |
| Reviews system | Add `reviews` table in Supabase, render on PDP |
| Inventory sync | Decrement stock on order, show "Out of Stock" when 0 |
| Email notifications | Supabase Edge Functions + Resend/SendGrid |
| Multi-language | Add translations object, toggle with a language selector |

---

## ALL COMMITS (in your name):

```
948f0d9 | RishiPlaysCodes | 🧹 Remove duplicate deploy workflow
27f5152 | RishiPlaysCodes | ✨ Add real backend: Supabase + real-time orders + WhatsApp + delivery partners
f096810 | Rishi Gurdatta  | Create static.yml
f6726eb | RishiPlaysCodes | 🚀 Add GitHub Pages auto-deploy workflow
77e9a14 | RishiPlaysCodes | 🚀 BABA FOOTWEAR: Complete 3D e-commerce website
```

---

*Documentation written by RishiPlaysCodes. Last updated: July 2026.*
