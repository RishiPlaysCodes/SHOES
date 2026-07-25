/* ===================================================================
   BABA FOOTWEAR — Shared UI helpers
   Header, footer, cart drawer, toasts, modal, formatting utilities.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.UI = (function () {
  const Store = BABA.Store;

  /* ---------- utilities ---------- */
  const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const discount = (p) => p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const stars = (r) => {
    const full = Math.floor(r), half = r - full >= 0.5;
    return '★'.repeat(full) + (half ? '⯪' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  };

  // Product media: real image if provided, else emoji fallback
  function media(p, cls) {
    if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'emoji-fallback',textContent:'${p.emoji || '👟'}'}))">`;
    return `<div class="emoji-fallback">${p.emoji || '👟'}</div>`;
  }

  /* ---------- toast ---------- */
  function toast(msg, kind) {
    const host = document.getElementById('toast-host');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    const ico = kind === 'err' ? '⚠️' : kind === 'ok' ? '✅' : '🛈';
    el.innerHTML = `<span class="tico">${ico}</span><span>${esc(msg)}</span>`;
    host.appendChild(el);
    setTimeout(() => { el.style.transition = '.3s'; el.style.opacity = '0'; el.style.transform = 'translateY(10px)'; }, 2600);
    setTimeout(() => el.remove(), 3000);
  }

  /* ---------- modal ---------- */
  function modal(html) {
    const host = document.getElementById('modal-host');
    host.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    host.classList.add('open');
    host.onclick = (e) => { if (e.target === host) closeModal(); };
    return host.querySelector('.modal');
  }
  function closeModal() {
    const host = document.getElementById('modal-host');
    host.classList.remove('open'); host.innerHTML = '';
  }

  /* ---------- header ---------- */
  function renderHeader() {
    const el = document.getElementById('site-header');
    const cc = Store.cartCount(), wc = Store.wishlistCount();
    const route = (location.hash || '#/').split('?')[0];
    const na = (h, label) => `<a href="${h}" class="${route === h ? 'active' : ''}">${label}</a>`;
    el.innerHTML = `
      <div class="header-inner">
        <a class="brand" href="#/">
          <span class="logo">👟</span>
          <span>BABA <b>FOOTWEAR</b><small>STEP INTO 3D</small></span>
        </a>
        <nav class="nav">
          ${na('#/', 'Home')}
          ${na('#/shop', 'Shop')}
          ${na('#/shop?cat=sneakers', 'Sneakers')}
          ${na('#/shop?cat=sports', 'Sports')}
          ${na('#/about', 'About')}
        </nav>
        <form class="header-search" onsubmit="return BABA.App.doSearch(event)">
          <span class="si">🔍</span>
          <input type="search" name="q" placeholder="Search shoes…" aria-label="Search products" />
        </form>
        <div class="header-actions">
          <a class="icon-btn" href="#/wishlist" title="Wishlist" aria-label="Wishlist">🤍${wc ? `<span class="badge">${wc}</span>` : ''}</a>
          <button class="icon-btn" onclick="BABA.UI.openCart()" title="Cart" aria-label="Cart">🛒${cc ? `<span class="badge">${cc}</span>` : ''}</button>
          <a class="icon-btn" href="#/admin" title="Manage store" aria-label="Admin">⚙️</a>
          <button class="icon-btn hamburger" onclick="BABA.UI.openMobileNav()" aria-label="Menu">☰</button>
        </div>
      </div>`;
  }

  function openMobileNav() {
    let m = document.getElementById('mobile-nav');
    if (!m) {
      m = document.createElement('div');
      m.id = 'mobile-nav'; m.className = 'mobile-nav';
      document.body.appendChild(m);
    }
    m.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <b style="font-family:var(--display);font-size:20px">Menu</b>
        <button class="icon-btn" onclick="BABA.UI.closeMobileNav()">✕</button>
      </div>
      <a href="#/" onclick="BABA.UI.closeMobileNav()">Home</a>
      <a href="#/shop" onclick="BABA.UI.closeMobileNav()">Shop All</a>
      <a href="#/shop?cat=sneakers" onclick="BABA.UI.closeMobileNav()">Sneakers</a>
      <a href="#/shop?cat=formal" onclick="BABA.UI.closeMobileNav()">Formal</a>
      <a href="#/shop?cat=sports" onclick="BABA.UI.closeMobileNav()">Sports</a>
      <a href="#/wishlist" onclick="BABA.UI.closeMobileNav()">Wishlist</a>
      <a href="#/about" onclick="BABA.UI.closeMobileNav()">About</a>
      <a href="#/admin" onclick="BABA.UI.closeMobileNav()">Manage Store</a>`;
    requestAnimationFrame(() => m.classList.add('open'));
  }
  function closeMobileNav() {
    const m = document.getElementById('mobile-nav');
    if (m) m.classList.remove('open');
  }

  /* ---------- footer ---------- */
  function renderFooter() {
    const el = document.getElementById('site-footer');
    const year = new Date().getFullYear();
    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <a class="brand" href="#/"><span class="logo">👟</span><span>BABA <b>FOOTWEAR</b></span></a>
            <p>Quality footwear for every step of your journey. Family-run, customer-loved — now with immersive 3D shopping.</p>
            <div class="socials">
              <a href="#/" title="Instagram" aria-label="Instagram">📸</a>
              <a href="#/" title="Facebook" aria-label="Facebook">📘</a>
              <a href="#/" title="WhatsApp" aria-label="WhatsApp">💬</a>
              <a href="#/" title="YouTube" aria-label="YouTube">▶️</a>
            </div>
          </div>
          <div>
            <h5>Shop</h5>
            <a href="#/shop?cat=sneakers">Sneakers</a>
            <a href="#/shop?cat=formal">Formal</a>
            <a href="#/shop?cat=sports">Sports</a>
            <a href="#/shop?cat=sandals">Sandals</a>
            <a href="#/shop?cat=kids">Kids</a>
          </div>
          <div>
            <h5>Help</h5>
            <a href="#/about">About Us</a>
            <a href="#/shop">Size Guide</a>
            <a href="#/shop">Shipping & Returns</a>
            <a href="#/shop">Track Order</a>
            <a href="#/admin">Store Manager</a>
          </div>
          <div>
            <h5>Stay in the loop</h5>
            <p class="muted" style="font-size:14px">Get drops, deals & style tips.</p>
            <form class="newsletter" onsubmit="return BABA.App.subscribe(event)">
              <input type="email" name="email" placeholder="Your email" required />
              <button class="btn btn-primary btn-sm" type="submit">Join</button>
            </form>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} BABA FOOTWEAR. Crafted with ❤️ for our customers.</span>
          <span>🔒 Secure checkout · UPI · Cards · COD</span>
        </div>
      </div>`;
  }

  /* ---------- cart drawer ---------- */
  function openCart() {
    renderCart();
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('drawer-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('drawer-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }
  function renderCart() {
    const el = document.getElementById('cart-drawer');
    const items = Store.cartDetailed();
    const subtotal = Store.cartSubtotal();
    const ship = subtotal === 0 || subtotal >= BABA.SHIPPING.free_over ? 0 : BABA.SHIPPING.flat;

    let body;
    if (!items.length) {
      body = `<div class="empty-state"><div class="em">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Find your perfect pair in the shop.</p>
        <a href="#/shop" class="btn btn-primary" style="margin-top:16px" onclick="BABA.UI.closeCart()">Start Shopping</a></div>`;
    } else {
      body = items.map(it => `
        <div class="mini-item">
          <div class="thumb">${media(it.product)}</div>
          <div class="mi-body">
            <div class="mi-title">${esc(it.product.name)}</div>
            <div class="mi-meta">${esc(it.size)} · <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${esc(it.color)};vertical-align:middle;border:1px solid #fff3"></span></div>
            <div class="mi-foot">
              <div class="mini-qty">
                <button onclick="BABA.UI.cartQty('${it.key}',${it.qty - 1})">−</button>
                <span>${it.qty}</span>
                <button onclick="BABA.UI.cartQty('${it.key}',${it.qty + 1})">+</button>
              </div>
              <strong>${money(it.lineTotal)}</strong>
            </div>
            <button class="mi-remove" onclick="BABA.UI.cartRemove('${it.key}')">Remove</button>
          </div>
        </div>`).join('');
    }

    el.innerHTML = `
      <div class="drawer-head">
        <h3>Your Cart (${Store.cartCount()})</h3>
        <button class="icon-btn" onclick="BABA.UI.closeCart()" aria-label="Close">✕</button>
      </div>
      <div class="drawer-body">${body}</div>
      ${items.length ? `
      <div class="drawer-foot">
        <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${ship === 0 ? 'FREE' : money(ship)}</span></div>
        <div class="summary-row total"><span>Total</span><span>${money(subtotal + ship)}</span></div>
        <a href="#/checkout" class="btn btn-primary btn-block btn-lg" style="margin-top:14px" onclick="BABA.UI.closeCart()">Checkout →</a>
        <a href="#/cart" class="btn btn-ghost btn-block" style="margin-top:10px" onclick="BABA.UI.closeCart()">View Full Cart</a>
      </div>` : ''}`;
  }
  function cartQty(key, qty) { Store.updateQty(key, Math.max(0, Math.min(10, qty))); }
  function cartRemove(key) { Store.removeFromCart(key); toast('Removed from cart'); }

  /* ---------- reusable product card ---------- */
  function productCard(p) {
    const wished = Store.isWished(p.id);
    const off = discount(p);
    const badge = p.badge === 'sale' && off ? `<span class="pill pill-sale">${off}% OFF</span>`
      : p.badge === 'new' ? '<span class="pill pill-new">New</span>'
      : p.badge === 'hot' ? '<span class="pill pill-hot">🔥 Hot</span>' : '';
    return `
      <div class="card">
        <a class="card-link" href="#/product/${p.id}" aria-label="${esc(p.name)}"></a>
        <div class="card-media">
          <div class="card-pills">${badge}</div>
          <button class="card-wish ${wished ? 'on' : ''}" onclick="event.stopPropagation();BABA.UI.wish('${p.id}',this)" aria-label="Wishlist">${wished ? '❤️' : '🤍'}</button>
          ${media(p)}
        </div>
        <div class="card-body">
          <span class="card-cat">${esc(p.brand || p.category)}</span>
          <div class="card-title">${esc(p.name)}</div>
          <div class="card-rating"><span class="stars">${stars(p.rating || 4.5)}</span> ${(p.rating || 4.5).toFixed(1)} <span class="muted">(${p.reviews || 0})</span></div>
          <div class="card-foot">
            <div class="price"><span class="now">${money(p.price)}</span>${p.mrp > p.price ? `<span class="was">${money(p.mrp)}</span>` : ''}</div>
            <button class="add" onclick="event.stopPropagation();BABA.UI.quickAdd('${p.id}')" title="Quick add" aria-label="Add to cart">+</button>
          </div>
        </div>
      </div>`;
  }

  function wish(id, btn) {
    const on = Store.toggleWishlist(id);
    if (btn) { btn.classList.toggle('on', on); btn.textContent = on ? '❤️' : '🤍'; }
    toast(on ? 'Added to wishlist ❤️' : 'Removed from wishlist');
  }

  // Quick add uses first available size + first color
  function quickAdd(id) {
    const p = Store.getProduct(id);
    if (!p) return;
    const size = (p.sizes || []).find(s => !(p.soldOut || []).includes(s)) || (p.sizes || [])['0'];
    if (!size) { toast('Out of stock', 'err'); return; }
    Store.addToCart({ id, size, color: (p.colors || ['#888'])[0], qty: 1 });
    toast(`${p.name} added to cart 🛒`, 'ok');
    openCart();
  }

  function renderChrome() { renderHeader(); renderFooter(); }

  // React to store changes: keep header badges + drawer fresh
  Store.on(() => {
    renderHeader();
    if (document.getElementById('cart-drawer').classList.contains('open')) renderCart();
  });

  return {
    money, esc, discount, stars, media,
    toast, modal, closeModal,
    renderHeader, renderFooter, renderChrome,
    openMobileNav, closeMobileNav,
    openCart, closeCart, renderCart, cartQty, cartRemove,
    productCard, wish, quickAdd,
  };
})();

// overlay click closes drawer
document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'drawer-overlay') BABA.UI.closeCart();
});
