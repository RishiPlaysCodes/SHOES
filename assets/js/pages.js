/* ===================================================================
   BABA FOOTWEAR — Page views
   Each page returns { html, mount? } . mount() runs after inject and
   may return a cleanup fn (used to dispose 3D viewers).
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Pages = (function () {
  const Store = BABA.Store, UI = BABA.UI;
  const { money, esc, discount, stars, media } = UI;

  /* ============================ HOME ============================ */
  function home() {
    const products = Store.getProducts();
    const featured = products.filter(p => p.badge === 'hot').slice(0, 4);
    const fresh = products.filter(p => p.badge === 'new').slice(0, 4);
    const trending = (featured.length ? featured : products).slice(0, 4);
    const cats = BABA.CATEGORIES.map(c => {
      const count = products.filter(p => p.category === c.id).length;
      return `<a class="cat-card" href="#/shop?cat=${c.id}">
        <div class="ico">${c.icon}</div><div class="nm">${c.name}</div><div class="ct">${count} styles</div></a>`;
    }).join('');

    const html = `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="hero-eyebrow">✨ Now shopping in immersive 3D</span>
            <h1>Step into the <em>future</em> of footwear.</h1>
            <p class="lead">Spin, zoom and customise every pair in real 3D before you buy. Premium comfort, honest prices — from BABA FOOTWEAR to your doorstep.</p>
            <div class="hero-cta">
              <a href="#/shop" class="btn btn-primary btn-lg">🛍️ Shop Collection</a>
              <a href="#/product/${trending[0] ? trending[0].id : ''}" class="btn btn-outline btn-lg">👟 Try 3D View</a>
            </div>
            <div class="hero-stats">
              <div><div class="num">12K+</div><div class="lbl">Happy customers</div></div>
              <div><div class="num">4.8★</div><div class="lbl">Avg. rating</div></div>
              <div><div class="num">50+</div><div class="lbl">Styles</div></div>
            </div>
          </div>
          <div class="viewer-3d" id="hero-3d">
            <div class="viewer-badge">🖱️ Drag to rotate · Live 3D</div>
            <div class="viewer-hint">Interactive model — try it!</div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:20px">
        <div class="container">
          <div class="features">
            <div class="feature"><div class="fi">🚚</div><div><h4>Free Shipping</h4><p>On orders over ₹999</p></div></div>
            <div class="feature"><div class="fi">🔁</div><div><h4>7-Day Returns</h4><p>Easy & hassle-free</p></div></div>
            <div class="feature"><div class="fi">🛡️</div><div><h4>Secure Payments</h4><p>UPI · Cards · COD</p></div></div>
            <div class="feature"><div class="fi">🏆</div><div><h4>Quality Assured</h4><p>Genuine products</p></div></div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:0">
        <div class="container">
          <div class="section-head"><div><div class="eyebrow">Browse</div><h2>Shop by Category</h2></div>
            <a href="#/shop" class="btn btn-ghost btn-sm">View all →</a></div>
          <div class="cats">${cats}</div>
        </div>
      </section>

      <section class="section" style="padding-top:0">
        <div class="container">
          <div class="section-head"><div><div class="eyebrow">🔥 Trending now</div><h2>Best Sellers</h2><p>The pairs everyone's talking about.</p></div>
            <a href="#/shop" class="btn btn-ghost btn-sm">See more →</a></div>
          <div class="grid grid-4">${trending.map(UI.productCard).join('')}</div>
        </div>
      </section>

      ${fresh.length ? `<section class="section" style="padding-top:0">
        <div class="container">
          <div class="section-head"><div><div class="eyebrow">✨ Just dropped</div><h2>New Arrivals</h2></div>
            <a href="#/shop" class="btn btn-ghost btn-sm">See more →</a></div>
          <div class="grid grid-4">${fresh.map(UI.productCard).join('')}</div>
        </div>
      </section>` : ''}

      <section class="section">
        <div class="container">
          <div class="panel" style="background:var(--grad-soft);border-color:var(--line-strong);display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap">
            <div><h2 style="font-size:28px">Own a pair in 3D 🎨</h2>
            <p class="muted" style="max-width:520px;margin-top:8px">Every product has a live 3D preview you can spin, zoom and re-colour. See exactly what you're getting — no surprises.</p></div>
            <a href="#/shop" class="btn btn-primary btn-lg">Explore in 3D</a>
          </div>
        </div>
      </section>`;

    return {
      html,
      mount() {
        const el = document.getElementById('hero-3d');
        const p = trending[0] || Store.getProducts()[0];
        const cols = p && p.colors ? { body: p.colors[0], sole: p.colors[1] || '#2a2a2a', accent: p.colors[2] || '#ffcf6b' } : undefined;
        const v = BABA.Shoe3D.mount(el, { colors: cols, autoRotate: true });
        return () => v.dispose();
      }
    };
  }

  /* ============================ SHOP ============================ */
  function shop(params) {
    const q = (params.q || '').toLowerCase();
    const cat = params.cat || 'all';
    const sort = params.sort || 'featured';
    const maxPrice = Number(params.max || 6000);

    const state = { cat, sort, maxPrice, q };

    function catChips() {
      const all = [{ id: 'all', name: 'All', icon: '🛍️' }].concat(BABA.CATEGORIES);
      return all.map(c => `<button class="chip ${state.cat === c.id ? 'active' : ''}" onclick="BABA.Pages._shopSet('cat','${c.id}')">${c.icon} ${c.name}</button>`).join('');
    }

    function computeList() {
      let list = Store.getProducts().slice();
      if (state.cat !== 'all') list = list.filter(p => p.category === state.cat);
      if (state.q) list = list.filter(p => (p.name + ' ' + (p.brand || '') + ' ' + p.category).toLowerCase().includes(state.q));
      list = list.filter(p => p.price <= state.maxPrice);
      switch (state.sort) {
        case 'low': list.sort((a, b) => a.price - b.price); break;
        case 'high': list.sort((a, b) => b.price - a.price); break;
        case 'rating': list.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
        case 'discount': list.sort((a, b) => discount(b) - discount(a)); break;
        default: list.sort((a, b) => (b.badge === 'hot' ? 1 : 0) - (a.badge === 'hot' ? 1 : 0));
      }
      return list;
    }

    function renderResults() {
      const list = computeList();
      const grid = document.getElementById('shop-grid');
      const count = document.getElementById('shop-count');
      if (count) count.textContent = `${list.length} product${list.length !== 1 ? 's' : ''}`;
      if (!grid) return;
      grid.innerHTML = list.length
        ? list.map(UI.productCard).join('')
        : `<div class="empty-state" style="grid-column:1/-1"><div class="em">🔍</div><h3>No shoes found</h3><p>Try adjusting filters or search.</p></div>`;
    }
    BABA.Pages._renderShopResults = renderResults;
    BABA.Pages._shopState = state;

    const catFilters = BABA.CATEGORIES.map(c =>
      `<label class="filter-opt"><input type="radio" name="fcat" value="${c.id}" ${state.cat === c.id ? 'checked' : ''} onchange="BABA.Pages._shopSet('cat','${c.id}')"> ${c.icon} ${c.name}</label>`
    ).join('');

    const title = state.cat === 'all' ? 'All Footwear' : (BABA.CATEGORIES.find(c => c.id === state.cat) || {}).name || 'Shop';

    const html = `
      <section class="section">
        <div class="container">
          <div class="crumb"><a href="#/">Home</a> / <span>Shop</span>${state.cat !== 'all' ? ' / <span>' + esc(title) + '</span>' : ''}</div>
          <div class="section-head"><div><div class="eyebrow">Collection</div><h2>${esc(title)}</h2></div></div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px">${catChips()}</div>

          <div class="shop-wrap">
            <aside class="filters">
              <div class="filter-group">
                <h4>Category</h4>
                <label class="filter-opt"><input type="radio" name="fcat" value="all" ${state.cat === 'all' ? 'checked' : ''} onchange="BABA.Pages._shopSet('cat','all')"> 🛍️ All</label>
                ${catFilters}
              </div>
              <div class="filter-group">
                <h4>Max Price <span class="range-val" id="price-val">${money(state.maxPrice)}</span></h4>
                <input type="range" min="500" max="6000" step="100" value="${state.maxPrice}"
                  oninput="document.getElementById('price-val').textContent='₹'+(+this.value).toLocaleString('en-IN')"
                  onchange="BABA.Pages._shopSet('max',this.value)">
              </div>
              <div class="filter-group">
                <button class="btn btn-ghost btn-block btn-sm" onclick="BABA.Pages._shopReset()">Clear filters</button>
              </div>
            </aside>

            <div>
              <div class="shop-toolbar">
                <span id="shop-count" class="muted"></span>
                <label style="display:flex;align-items:center;gap:10px;font-size:14px" class="muted">Sort by
                  <select onchange="BABA.Pages._shopSet('sort',this.value)">
                    <option value="featured" ${state.sort === 'featured' ? 'selected' : ''}>Featured</option>
                    <option value="low" ${state.sort === 'low' ? 'selected' : ''}>Price: Low to High</option>
                    <option value="high" ${state.sort === 'high' ? 'selected' : ''}>Price: High to Low</option>
                    <option value="rating" ${state.sort === 'rating' ? 'selected' : ''}>Top Rated</option>
                    <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest Discount</option>
                  </select>
                </label>
              </div>
              <div class="grid grid-3" id="shop-grid"></div>
            </div>
          </div>
        </div>
      </section>`;

    return { html, mount() { renderResults(); } };
  }

  // Shop filter mutation helpers (update URL so state is shareable)
  function _shopSet(key, val) {
    const s = BABA.Pages._shopState; if (!s) return;
    if (key === 'max') val = Number(val);
    s[key] = val;
    const params = new URLSearchParams();
    if (s.cat && s.cat !== 'all') params.set('cat', s.cat);
    if (s.sort && s.sort !== 'featured') params.set('sort', s.sort);
    if (s.maxPrice && s.maxPrice !== 6000) params.set('max', s.maxPrice);
    if (s.q) params.set('q', s.q);
    const qs = params.toString();
    history.replaceState(null, '', '#/shop' + (qs ? '?' + qs : ''));
    BABA.Pages._renderShopResults();
    // reflect category chips active state
    document.querySelectorAll('.chip').forEach(c => {});
  }
  function _shopReset() { location.hash = '#/shop'; }

  /* ========================= PRODUCT DETAIL ========================= */
  function product(params) {
    const p = Store.getProduct(params.id);
    if (!p) return notFound();

    const off = discount(p);
    const sizes = p.sizes || [];
    const colors = p.colors || ['#e2502b', '#2a2a2a', '#ffcf6b'];
    const sel = { size: sizes.find(s => !(p.soldOut || []).includes(s)) || null, color: colors[0], qty: 1 };
    BABA.Pages._pdp = { p, sel };

    const related = Store.getProducts().filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);

    const sizeBtns = sizes.map(s => {
      const out = (p.soldOut || []).includes(s);
      return `<button class="size ${out ? 'out' : ''} ${sel.size === s ? 'active' : ''}" ${out ? 'disabled' : ''} onclick="BABA.Pages._pdpSize('${s}',this)">${esc(s)}</button>`;
    }).join('');

    const colorSwatches = colors.map((c, i) =>
      `<div class="swatch ${i === 0 ? 'active' : ''}" style="background:${esc(c)}" title="${esc(c)}" onclick="BABA.Pages._pdpColor('${esc(c)}',this)"></div>`
    ).join('');

    // extra preset palettes for the 3D customiser
    const presetSwatches = BABA.COLOR_PRESETS.map(pr =>
      `<div class="swatch" style="background:linear-gradient(135deg,${pr.body} 50%,${pr.accent} 50%)" title="${pr.name}" onclick='BABA.Pages._pdpPreset(${JSON.stringify(pr)})'></div>`
    ).join('');

    const html = `
      <section class="section">
        <div class="container">
          <div class="crumb"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / <a href="#/shop?cat=${p.category}">${esc((BABA.CATEGORIES.find(c => c.id === p.category) || {}).name || p.category)}</a> / <span>${esc(p.name)}</span></div>
          <div class="pdp">
            <div class="pdp-3d">
              <div class="viewer-3d" id="pdp-3d" style="min-height:440px">
                <div class="viewer-badge">🖱️ Drag · Scroll to zoom · Live 3D</div>
                <div class="viewer-hint">Rotate & re-colour your pair</div>
              </div>
              <div style="margin-top:16px">
                <div class="opt-row" style="margin:0">
                  <div class="lbl">🎨 3D Colour Studio <span class="muted" style="font-weight:400;text-transform:none;letter-spacing:0">tap to recolour the model</span></div>
                  <div class="swatches">${presetSwatches}</div>
                </div>
              </div>
            </div>

            <div class="pdp-info">
              <span class="card-cat">${esc(p.brand || p.category)}</span>
              <h1>${esc(p.name)}</h1>
              <div class="card-rating"><span class="stars">${stars(p.rating || 4.5)}</span> <strong>${(p.rating || 4.5).toFixed(1)}</strong> <span class="muted">· ${p.reviews || 0} reviews</span></div>
              <div class="pdp-price">
                <span class="now">${money(p.price)}</span>
                ${p.mrp > p.price ? `<span class="was">${money(p.mrp)}</span><span class="off">${off}% OFF</span>` : ''}
              </div>
              <p class="muted">${esc(p.desc || '')}</p>

              <div class="opt-row">
                <div class="lbl"><span>Colour</span></div>
                <div class="swatches" id="pdp-colors">${colorSwatches}</div>
              </div>

              <div class="opt-row">
                <div class="lbl"><span>Select Size</span><a href="#/shop" style="text-transform:none;letter-spacing:0;color:var(--gold)">Size guide</a></div>
                <div class="sizes" id="pdp-sizes">${sizeBtns}</div>
                <div class="err-msg" id="size-err" style="color:var(--red);font-size:13px;min-height:16px"></div>
              </div>

              <div class="opt-row">
                <div class="lbl"><span>Quantity</span></div>
                <div class="qty">
                  <button onclick="BABA.Pages._pdpQty(-1)">−</button>
                  <span id="pdp-qty">1</span>
                  <button onclick="BABA.Pages._pdpQty(1)">+</button>
                </div>
              </div>

              <div class="pdp-actions">
                <button class="btn btn-primary btn-lg" style="flex:1" onclick="BABA.Pages._pdpAdd()">🛒 Add to Cart</button>
                <button class="btn btn-outline btn-lg" onclick="BABA.Pages._pdpBuy()">⚡ Buy Now</button>
                <button class="btn btn-ghost btn-lg" id="pdp-wish" onclick="BABA.Pages._pdpWish(this)">${Store.isWished(p.id) ? '❤️' : '🤍'}</button>
              </div>

              <div class="pdp-meta">
                <div class="row"><span class="ic">🚚</span> Free delivery over ₹999 · Ships in 2–4 days</div>
                <div class="row"><span class="ic">🔁</span> 7-day easy returns & exchange</div>
                <div class="row"><span class="ic">🛡️</span> ${p.stock > 0 ? `<span style="color:var(--green)">In stock</span> · ${p.stock} left` : '<span style="color:var(--red)">Out of stock</span>'}</div>
              </div>

              <div class="accordion">
                <div class="acc-item open"><button class="acc-head" onclick="BABA.Pages._acc(this)">Features <span>−</span></button>
                  <div class="acc-body"><ul style="padding-left:18px;margin-top:8px">${(p.features || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul></div></div>
                <div class="acc-item"><button class="acc-head" onclick="BABA.Pages._acc(this)">Delivery & Returns <span>+</span></button>
                  <div class="acc-body">Free shipping on orders above ₹999. Standard delivery in 2–4 business days. Return within 7 days if unworn, in original packaging.</div></div>
                <div class="acc-item"><button class="acc-head" onclick="BABA.Pages._acc(this)">Care Guide <span>+</span></button>
                  <div class="acc-body">Wipe with a soft damp cloth. Air-dry away from direct heat. Avoid machine wash unless specified.</div></div>
              </div>
            </div>
          </div>

          ${related.length ? `<div style="margin-top:64px">
            <div class="section-head"><div><div class="eyebrow">You may also like</div><h2>Similar Styles</h2></div></div>
            <div class="grid grid-4">${related.map(UI.productCard).join('')}</div>
          </div>` : ''}
        </div>
      </section>`;

    return {
      html,
      mount() {
        const el = document.getElementById('pdp-3d');
        const v = BABA.Shoe3D.mount(el, {
          colors: { body: colors[0], sole: colors[1] || '#2a2a2a', accent: colors[2] || '#ffcf6b' },
          autoRotate: true, emoji: p.emoji,
        });
        BABA.Pages._pdpViewer = v;
        return () => { v.dispose(); BABA.Pages._pdpViewer = null; };
      }
    };
  }

  // PDP interaction handlers
  function _pdpSize(s, btn) {
    BABA.Pages._pdp.sel.size = s;
    document.querySelectorAll('#pdp-sizes .size').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('size-err').textContent = '';
  }
  function _pdpColor(c, sw) {
    BABA.Pages._pdp.sel.color = c;
    document.querySelectorAll('#pdp-colors .swatch').forEach(x => x.classList.remove('active'));
    sw.classList.add('active');
    // update 3D body colour to match chosen colourway
    if (BABA.Pages._pdpViewer) BABA.Pages._pdpViewer.setColors({ body: c });
  }
  function _pdpPreset(pr) {
    if (BABA.Pages._pdpViewer) BABA.Pages._pdpViewer.setColors({ body: pr.body, sole: pr.sole, accent: pr.accent });
    UI.toast('Colourway applied 🎨');
  }
  function _pdpQty(d) {
    const s = BABA.Pages._pdp.sel;
    s.qty = Math.max(1, Math.min(10, s.qty + d));
    document.getElementById('pdp-qty').textContent = s.qty;
  }
  function _pdpAdd(silent) {
    const { p, sel } = BABA.Pages._pdp;
    if (!sel.size) { document.getElementById('size-err').textContent = 'Please select a size'; UI.toast('Select a size first', 'err'); return false; }
    Store.addToCart({ id: p.id, size: sel.size, color: sel.color, qty: sel.qty });
    if (!silent) { UI.toast(`${p.name} added to cart 🛒`, 'ok'); UI.openCart(); }
    return true;
  }
  function _pdpBuy() { if (_pdpAdd(true)) location.hash = '#/checkout'; }
  function _pdpWish(btn) {
    const on = Store.toggleWishlist(BABA.Pages._pdp.p.id);
    btn.textContent = on ? '❤️' : '🤍';
    UI.toast(on ? 'Added to wishlist ❤️' : 'Removed from wishlist');
  }
  function _acc(head) {
    const item = head.closest('.acc-item');
    item.classList.toggle('open');
    head.querySelector('span').textContent = item.classList.contains('open') ? '−' : '+';
  }

  /* ============================ CART PAGE ============================ */
  function cart() {
    function view() {
      const items = Store.cartDetailed();
      const subtotal = Store.cartSubtotal();
      const ship = subtotal === 0 || subtotal >= BABA.SHIPPING.free_over ? 0 : BABA.SHIPPING.flat;
      if (!items.length) {
        return `<div class="empty-state"><div class="em">🛒</div><h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet.</p>
          <a href="#/shop" class="btn btn-primary" style="margin-top:16px">Browse Shoes</a></div>`;
      }
      const rows = items.map(it => `
        <div class="mini-item" style="padding:18px 0">
          <div class="thumb" style="width:96px;height:96px">${media(it.product)}</div>
          <div class="mi-body">
            <a href="#/product/${it.id}" class="mi-title" style="font-size:16px">${esc(it.product.name)}</a>
            <div class="mi-meta">Size ${esc(it.size)} · <span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${esc(it.color)};vertical-align:middle;border:1px solid #fff3"></span> · ${money(it.product.price)}</div>
            <div class="mi-foot" style="margin-top:10px">
              <div class="mini-qty">
                <button onclick="BABA.UI.cartQty('${it.key}',${it.qty - 1})">−</button><span>${it.qty}</span><button onclick="BABA.UI.cartQty('${it.key}',${it.qty + 1})">+</button>
              </div>
              <strong style="font-size:17px">${money(it.lineTotal)}</strong>
            </div>
            <button class="mi-remove" onclick="BABA.UI.cartRemove('${it.key}')">🗑 Remove</button>
          </div>
        </div>`).join('');
      return `
        <div class="checkout-wrap">
          <div class="panel">
            <h3>🛒 Shopping Cart (${Store.cartCount()} items)</h3>
            ${rows}
          </div>
          <div class="order-summary">
            <div class="panel">
              <h3>Order Summary</h3>
              <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
              <div class="summary-row"><span>Shipping</span><span>${ship === 0 ? '<span style="color:var(--green)">FREE</span>' : money(ship)}</span></div>
              ${subtotal < BABA.SHIPPING.free_over && subtotal > 0 ? `<p class="muted" style="font-size:13px">Add ${money(BABA.SHIPPING.free_over - subtotal)} more for free shipping 🚚</p>` : ''}
              <div class="summary-row total"><span>Total</span><span>${money(subtotal + ship)}</span></div>
              <a href="#/checkout" class="btn btn-primary btn-block btn-lg" style="margin-top:16px">Proceed to Checkout →</a>
              <a href="#/shop" class="btn btn-ghost btn-block" style="margin-top:10px">Continue Shopping</a>
            </div>
          </div>
        </div>`;
    }
    const html = `<section class="section"><div class="container">
      <div class="crumb"><a href="#/">Home</a> / <span>Cart</span></div>
      <div id="cart-page">${view()}</div></div></section>`;
    const rerender = () => { const el = document.getElementById('cart-page'); if (el) el.innerHTML = view(); };
    return {
      html,
      mount() { const off = Store.on(rerender); return () => { if (off) off(); }; }
    };
  }

  /* ============================ WISHLIST ============================ */
  function wishlist() {
    const ids = Store.getWishlist();
    const items = ids.map(id => Store.getProduct(id)).filter(Boolean);
    const html = `<section class="section"><div class="container">
      <div class="crumb"><a href="#/">Home</a> / <span>Wishlist</span></div>
      <div class="section-head"><div><div class="eyebrow">Saved</div><h2>Your Wishlist ❤️</h2></div></div>
      ${items.length
        ? `<div class="grid grid-4">${items.map(UI.productCard).join('')}</div>`
        : `<div class="empty-state"><div class="em">🤍</div><h3>No favourites yet</h3><p>Tap the heart on any product to save it here.</p><a href="#/shop" class="btn btn-primary" style="margin-top:16px">Discover Shoes</a></div>`}
    </div></section>`;
    return { html };
  }

  /* ============================ ABOUT ============================ */
  function about() {
    const html = `<section class="section"><div class="container" style="max-width:820px">
      <div class="crumb"><a href="#/">Home</a> / <span>About</span></div>
      <div class="eyebrow">Our story</div>
      <h1 style="font-size:42px;margin-bottom:16px">More than a shoe shop.</h1>
      <p class="lead muted">BABA FOOTWEAR started as a small family store with one belief: everyone deserves footwear that feels as good as it looks — at a price that's fair.</p>
      <p class="muted" style="margin:20px 0">Today we bring that same care online with an immersive 3D shopping experience, so you can see every stitch and curve before you buy. From daily sneakers to formal classics, sports performers to comfy sandals — every pair is chosen with you in mind.</p>
      <div class="features" style="margin-top:30px">
        <div class="feature"><div class="fi">👨‍👩‍👦</div><div><h4>Family Run</h4><p>Personal service, always</p></div></div>
        <div class="feature"><div class="fi">🏆</div><div><h4>Genuine Quality</h4><p>Every pair inspected</p></div></div>
        <div class="feature"><div class="fi">💬</div><div><h4>Real Support</h4><p>We're a message away</p></div></div>
        <div class="feature"><div class="fi">🌍</div><div><h4>Delivered Everywhere</h4><p>Across the country</p></div></div>
      </div>
      <div class="panel" style="margin-top:34px;text-align:center;background:var(--grad-soft)">
        <h2 style="font-size:26px">Ready to find your pair?</h2>
        <a href="#/shop" class="btn btn-primary btn-lg" style="margin-top:16px">Shop Now</a>
      </div>
    </div></section>`;
    return { html };
  }

  /* ============================ CHECKOUT ============================ */
  function checkout() {
    const items = Store.cartDetailed();
    if (!items.length) {
      return { html: `<section class="section"><div class="container">
        <div class="empty-state"><div class="em">🛒</div><h3>Your cart is empty</h3>
        <p>Add items before checking out.</p>
        <a href="#/shop" class="btn btn-primary" style="margin-top:16px">Shop Now</a></div></div></section>` };
    }

    const coupon = { applied: null };
    BABA.Pages._checkout = { coupon, pay: 'upi' };

    function totals() {
      const subtotal = Store.cartSubtotal();
      const ship = subtotal >= BABA.SHIPPING.free_over ? 0 : BABA.SHIPPING.flat;
      let disc = 0;
      if (coupon.applied) {
        const c = coupon.applied;
        disc = c.type === 'pct' ? Math.round(subtotal * c.value / 100) : c.value;
        disc = Math.min(disc, subtotal);
      }
      const total = Math.max(0, subtotal - disc + ship);
      return { subtotal, ship, disc, total };
    }

    function summaryHTML() {
      const t = totals();
      return `
        <div class="summary-row"><span>Subtotal (${Store.cartCount()} items)</span><span>${money(t.subtotal)}</span></div>
        ${t.disc ? `<div class="summary-row" style="color:var(--green)"><span>Discount (${esc(coupon.applied.code)})</span><span>− ${money(t.disc)}</span></div>` : ''}
        <div class="summary-row"><span>Shipping</span><span>${t.ship === 0 ? '<span style="color:var(--green)">FREE</span>' : money(t.ship)}</span></div>
        <div class="summary-row total"><span>Total</span><span>${money(t.total)}</span></div>`;
    }
    BABA.Pages._checkoutSummary = () => { const el = document.getElementById('ck-summary'); if (el) el.innerHTML = summaryHTML(); };

    const miniItems = items.map(it => `
      <div class="mini-item">
        <div class="thumb">${media(it.product)}</div>
        <div class="mi-body">
          <div class="mi-title">${esc(it.product.name)}</div>
          <div class="mi-meta">Size ${esc(it.size)} · Qty ${it.qty}</div>
        </div>
        <strong>${money(it.lineTotal)}</strong>
      </div>`).join('');

    const html = `
      <section class="section"><div class="container">
        <div class="crumb"><a href="#/">Home</a> / <a href="#/cart">Cart</a> / <span>Checkout</span></div>
        <div class="section-head"><div><div class="eyebrow">Almost there</div><h2>Secure Checkout 🔒</h2></div></div>
        <div class="checkout-wrap">
          <form id="checkout-form" novalidate onsubmit="return BABA.Pages._placeOrder(event)">
            <div class="panel" style="margin-bottom:22px">
              <h3>📇 Contact Details</h3>
              <div class="form-grid">
                <div class="field"><label>Full Name <span class="req">*</span></label><input name="name" autocomplete="name" placeholder="John Doe"><div class="err-msg"></div></div>
                <div class="field"><label>Phone <span class="req">*</span></label><input name="phone" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile"><div class="err-msg"></div></div>
                <div class="field col-2"><label>Email <span class="req">*</span></label><input name="email" type="email" autocomplete="email" placeholder="you@email.com"><div class="err-msg"></div></div>
              </div>
            </div>

            <div class="panel" style="margin-bottom:22px">
              <h3>🏠 Delivery Address</h3>
              <div class="form-grid">
                <div class="field col-2"><label>Address Line <span class="req">*</span></label><input name="address" autocomplete="street-address" placeholder="House no, street, area"><div class="err-msg"></div></div>
                <div class="field"><label>City <span class="req">*</span></label><input name="city" placeholder="City"><div class="err-msg"></div></div>
                <div class="field"><label>State <span class="req">*</span></label><input name="state" placeholder="State"><div class="err-msg"></div></div>
                <div class="field"><label>Pincode <span class="req">*</span></label><input name="pincode" inputmode="numeric" placeholder="6-digit"><div class="err-msg"></div></div>
                <div class="field"><label>Landmark (optional)</label><input name="landmark" placeholder="Near…"><div class="err-msg"></div></div>
              </div>
            </div>

            <div class="panel">
              <h3>💳 Payment Method</h3>
              <div class="pay-methods">
                <label class="pay-opt active"><input type="radio" name="pay" value="upi" checked onchange="BABA.Pages._payPick(this)"> <span>📱 UPI / GPay / PhonePe</span></label>
                <label class="pay-opt"><input type="radio" name="pay" value="card" onchange="BABA.Pages._payPick(this)"> <span>💳 Credit / Debit Card</span></label>
                <label class="pay-opt"><input type="radio" name="pay" value="cod" onchange="BABA.Pages._payPick(this)"> <span>💵 Cash on Delivery</span></label>
              </div>
              <div id="card-fields" class="form-grid hide" style="margin-top:16px">
                <div class="field col-2"><label>Card Number <span class="req">*</span></label><input name="card" inputmode="numeric" placeholder="1234 5678 9012 3456" maxlength="19"><div class="err-msg"></div></div>
                <div class="field"><label>Expiry (MM/YY) <span class="req">*</span></label><input name="exp" placeholder="MM/YY" maxlength="5"><div class="err-msg"></div></div>
                <div class="field"><label>CVV <span class="req">*</span></label><input name="cvv" type="password" inputmode="numeric" placeholder="•••" maxlength="4"><div class="err-msg"></div></div>
              </div>
              <p class="muted" style="font-size:13px;margin-top:14px">🔒 This is a demo store — no real payment is processed and no card data is stored.</p>
            </div>

            <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:22px">Place Order 🎉</button>
          </form>

          <div class="order-summary">
            <div class="panel">
              <h3>Order Summary</h3>
              <div style="max-height:280px;overflow:auto;margin-bottom:10px">${miniItems}</div>
              <div class="coupon-row">
                <input id="coupon-input" placeholder="Coupon code (try BABA10)">
                <button type="button" class="btn btn-ghost" onclick="BABA.Pages._applyCoupon()">Apply</button>
              </div>
              <div id="coupon-msg" style="font-size:13px;min-height:16px"></div>
              <div id="ck-summary">${summaryHTML()}</div>
              <p class="muted" style="font-size:12px;margin-top:12px;text-align:center">By placing this order you agree to our terms.</p>
            </div>
          </div>
        </div>
      </div></section>`;

    return { html };
  }

  function _payPick(radio) {
    document.querySelectorAll('.pay-opt').forEach(o => o.classList.remove('active'));
    radio.closest('.pay-opt').classList.add('active');
    BABA.Pages._checkout.pay = radio.value;
    document.getElementById('card-fields').classList.toggle('hide', radio.value !== 'card');
  }

  function _applyCoupon() {
    const input = document.getElementById('coupon-input');
    const msg = document.getElementById('coupon-msg');
    const code = (input.value || '').trim().toUpperCase();
    const c = BABA.COUPONS[code];
    const subtotal = Store.cartSubtotal();
    if (!c) { msg.style.color = 'var(--red)'; msg.textContent = 'Invalid coupon code'; return; }
    if (subtotal < c.min) { msg.style.color = 'var(--red)'; msg.textContent = `Minimum order ${money(c.min)} required`; return; }
    BABA.Pages._checkout.coupon.applied = { ...c, code };
    msg.style.color = 'var(--green)';
    msg.textContent = `✓ ${c.label} applied!`;
    BABA.Pages._checkoutSummary();
    UI.toast('Coupon applied 🎉', 'ok');
  }

  // ---- validation ----
  function _validators() {
    return {
      name: v => /^[a-zA-Z][a-zA-Z .'-]{1,48}$/.test(v.trim()) || 'Enter a valid name',
      phone: v => /^[6-9]\d{9}$/.test(v.trim()) || 'Enter a valid 10-digit mobile',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email',
      address: v => v.trim().length >= 6 || 'Enter your full address',
      city: v => v.trim().length >= 2 || 'Enter your city',
      state: v => v.trim().length >= 2 || 'Enter your state',
      pincode: v => /^\d{6}$/.test(v.trim()) || 'Enter a valid 6-digit pincode',
    };
  }
  function _cardValidators() {
    return {
      card: v => /^\d{4} ?\d{4} ?\d{4} ?\d{4}$/.test(v.trim()) || 'Enter a valid 16-digit card',
      exp: v => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v.trim()) || 'MM/YY',
      cvv: v => /^\d{3,4}$/.test(v.trim()) || '3–4 digits',
    };
  }
  function _setFieldError(form, name, message) {
    const input = form.elements[name]; if (!input) return true;
    const field = input.closest('.field');
    const err = field ? field.querySelector('.err-msg') : null;
    if (message === true || message == null) {
      if (field) field.classList.remove('error'); if (err) err.textContent = '';
      return true;
    }
    if (field) field.classList.add('error'); if (err) err.textContent = message;
    return false;
  }

  function _placeOrder(e) {
    e.preventDefault();
    const form = e.target;
    let ok = true, firstBad = null;
    const rules = _validators();
    if (BABA.Pages._checkout.pay === 'card') Object.assign(rules, _cardValidators());

    Object.keys(rules).forEach(name => {
      const input = form.elements[name];
      if (!input) return;
      const res = rules[name](input.value || '');
      const good = _setFieldError(form, name, res);
      if (!good) { ok = false; if (!firstBad) firstBad = input; }
    });

    if (!ok) {
      UI.toast('Please fix the highlighted fields', 'err');
      if (firstBad) firstBad.focus();
      return false;
    }

    const t = (() => {
      const subtotal = Store.cartSubtotal();
      const ship = subtotal >= BABA.SHIPPING.free_over ? 0 : BABA.SHIPPING.flat;
      const c = BABA.Pages._checkout.coupon.applied;
      let disc = 0;
      if (c) { disc = c.type === 'pct' ? Math.round(subtotal * c.value / 100) : c.value; disc = Math.min(disc, subtotal); }
      return { subtotal, ship, disc, total: Math.max(0, subtotal - disc + ship) };
    })();

    const orderId = 'BABA' + Date.now().toString().slice(-8);
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: Store.cartDetailed().map(it => ({ id: it.id, name: it.product.name, size: it.size, color: it.color, qty: it.qty, price: it.product.price })),
      customer: { name: form.name.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim() },
      address: { line: form.address.value.trim(), city: form.city.value.trim(), state: form.state.value.trim(), pincode: form.pincode.value.trim(), landmark: form.landmark.value.trim() },
      payment: BABA.Pages._checkout.pay,
      totals: t,
    };

    // async save (Supabase or local) with a loading state, then confirm
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Placing order…'; }
    Store.placeOrder(order)
      .then(() => { location.hash = '#/order/' + orderId; })
      .catch(() => {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Place Order 🎉'; }
        UI.toast('Could not place order. Please try again.', 'err');
      });
    return false;
  }

  function orderConfirm(params) {
    const order = Store.getOrder(params.id);
    const html = `<section class="section"><div class="container">
      <div class="confirm">
        <div class="big">🎉</div>
        <h1 style="font-size:32px">Order Confirmed!</h1>
        <p class="muted" style="margin:10px 0">Thank you${order ? ', ' + esc(order.customer.name.split(' ')[0]) : ''}! Your order has been placed successfully.</p>
        <p>Order ID: <span class="order-id">${esc(params.id)}</span></p>
        ${order ? `<div class="panel" style="text-align:left;margin-top:24px">
          <div class="summary-row"><span>Items</span><span>${order.items.reduce((n, i) => n + i.qty, 0)}</span></div>
          <div class="summary-row"><span>Payment</span><span>${order.payment.toUpperCase()}</span></div>
          <div class="summary-row total"><span>Total Paid</span><span>${money(order.totals.total)}</span></div>
          <p class="muted" style="font-size:13px;margin-top:12px">Delivering to ${esc(order.address.line)}, ${esc(order.address.city)} — ${esc(order.address.pincode)}</p>
        </div>` : ''}
        <p class="muted" style="margin-top:18px">A confirmation has been sent to your email. Estimated delivery: 2–4 days 🚚</p>
        <a href="#/shop" class="btn btn-primary btn-lg" style="margin-top:20px">Continue Shopping</a>
      </div>
    </div></section>`;
    return { html };
  }

  function notFound() {
    return { html: `<section class="section"><div class="container center" style="padding:80px 0">
      <div style="font-size:80px">🧦</div>
      <h1 style="font-size:38px;margin:10px 0">404 — Page not found</h1>
      <p class="muted">The page you're looking for wandered off.</p>
      <a href="#/" class="btn btn-primary" style="margin-top:20px">Back Home</a>
    </div></section>` };
  }

  return {
    home, shop, product, cart, wishlist, about, checkout, orderConfirm, notFound,
    // exposed handlers
    _shopSet, _shopReset,
    _pdpSize, _pdpColor, _pdpPreset, _pdpQty, _pdpAdd, _pdpBuy, _pdpWish, _acc,
    _payPick, _applyCoupon, _placeOrder,
  };
})();
