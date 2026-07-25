/* ===================================================================
   BABA FOOTWEAR — Store Manager (Admin)
   Password-gated (client-side gate for demo). Lets the shop owner
   add / edit / delete products with image upload (stored as base64
   in localStorage) or an image URL. Also manage orders.

   NOTE: This is a client-side gate for a static demo site. For a real
   public store, product management must live behind a real server +
   authenticated API. The default passcode is shown on the login card.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Admin = (function () {
  const Store = BABA.Store, UI = BABA.UI;
  const { money, esc } = UI;
  const PASSCODE = 'baba123'; // change this in assets/js/admin.js

  function page() {
    if (!Store.isAdmin()) return gate();
    return dashboard();
  }

  /* ---------------- login gate ---------------- */
  function gate() {
    const html = `<section class="section"><div class="container">
      <div class="admin-gate panel">
        <div style="font-size:52px">🔐</div>
        <h2 style="font-size:26px;margin:8px 0">Store Manager</h2>
        <p class="muted" style="margin-bottom:20px">Enter the passcode to manage products & orders.</p>
        <form onsubmit="return BABA.Admin._login(event)">
          <div class="field" style="text-align:left"><label>Passcode</label>
            <input name="pass" type="password" placeholder="Enter passcode" autofocus>
            <div class="err-msg" id="gate-err"></div>
          </div>
          <button class="btn btn-primary btn-block btn-lg" style="margin-top:14px">Unlock</button>
        </form>
        <p class="muted" style="font-size:12px;margin-top:16px">Demo passcode: <b>baba123</b> · change it in <code>assets/js/admin.js</code></p>
      </div>
    </div></section>`;
    return { html };
  }
  function _login(e) {
    e.preventDefault();
    const val = e.target.pass.value;
    if (val === PASSCODE) { Store.setAdmin(true); UI.toast('Welcome back, boss 👋', 'ok'); BABA.App.render(); }
    else { document.getElementById('gate-err').textContent = 'Wrong passcode'; UI.toast('Wrong passcode', 'err'); }
    return false;
  }
  function _logout() { Store.setAdmin(false); UI.toast('Logged out'); location.hash = '#/'; }

  /* ---------------- dashboard ---------------- */
  function dashboard() {
    const products = Store.getProducts();
    const orders = Store.getOrders();
    const revenue = orders.reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);

    const rows = products.map(p => `
      <tr>
        <td><div class="admin-thumb">${UI.media(p)}</div></td>
        <td><strong>${esc(p.name)}</strong><br><span class="muted" style="font-size:12px">${esc(p.id)}</span></td>
        <td>${esc((BABA.CATEGORIES.find(c => c.id === p.category) || {}).name || p.category)}</td>
        <td>${money(p.price)}<br><span class="muted" style="font-size:12px;text-decoration:line-through">${money(p.mrp)}</span></td>
        <td>${p.stock ?? 0}</td>
        <td><div class="tbl-actions">
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._edit('${p.id}')">✏️ Edit</button>
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._del('${p.id}')">🗑</button>
        </div></td>
      </tr>`).join('');

    const orderRows = orders.length ? orders.slice(0, 8).map(o => `
      <tr>
        <td><strong>${esc(o.id)}</strong></td>
        <td>${esc(o.customer.name)}<br><span class="muted" style="font-size:12px">${esc(o.customer.phone)}</span></td>
        <td>${o.items.reduce((n, i) => n + i.qty, 0)} items</td>
        <td>${money(o.totals.total)}</td>
        <td>${(o.payment || '').toUpperCase()}</td>
        <td class="muted" style="font-size:12px">${new Date(o.date).toLocaleDateString()}</td>
      </tr>`).join('') : `<tr><td colspan="6" class="muted" style="text-align:center;padding:24px">No orders yet.</td></tr>`;

    const html = `<section class="section"><div class="container">
      <div class="admin-head">
        <div><div class="eyebrow">⚙️ Store Manager</div><h2>Dashboard</h2></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="BABA.Admin._new()">＋ Add Product</button>
          <button class="btn btn-ghost" onclick="BABA.Admin._reset()">↺ Reset to samples</button>
          <button class="btn btn-outline" onclick="BABA.Admin._logout()">Logout</button>
        </div>
      </div>

      <div class="features" style="margin-bottom:28px">
        <div class="feature"><div class="fi">📦</div><div><h4>${products.length}</h4><p>Products</p></div></div>
        <div class="feature"><div class="fi">🧾</div><div><h4>${orders.length}</h4><p>Orders</p></div></div>
        <div class="feature"><div class="fi">💰</div><div><h4>${money(revenue)}</h4><p>Revenue</p></div></div>
        <div class="feature"><div class="fi">❤️</div><div><h4>${Store.wishlistCount()}</h4><p>Wishlisted</p></div></div>
      </div>

      <h3 style="margin-bottom:14px">Products</h3>
      <div style="overflow-x:auto">
        <table class="admin-table">
          <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

      <h3 style="margin:34px 0 14px">Recent Orders</h3>
      <div style="overflow-x:auto">
        <table class="admin-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Date</th></tr></thead>
          <tbody>${orderRows}</tbody>
        </table>
      </div>
    </div></section>`;
    return { html };
  }

  /* ---------------- product form (modal) ---------------- */
  let draftImage = null; // holds base64/url for the product being edited

  function _new() { openForm(null); }
  function _edit(id) { openForm(Store.getProduct(id)); }

  function openForm(p) {
    const isEdit = !!p;
    draftImage = p && p.image ? p.image : null;
    const catOpts = BABA.CATEGORIES.map(c => `<option value="${c.id}" ${p && p.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
    const colors = (p && p.colors) || ['#e2502b', '#2a2a2a', '#ffcf6b'];
    const sizes = (p && p.sizes) ? p.sizes.join(', ') : 'UK 6, UK 7, UK 8, UK 9, UK 10';
    const features = (p && p.features) ? p.features.join('\n') : '';

    const m = UI.modal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3>${isEdit ? '✏️ Edit Product' : '＋ Add Product'}</h3>
        <button class="icon-btn" onclick="BABA.UI.closeModal()">✕</button>
      </div>
      <form id="prod-form" onsubmit="return BABA.Admin._save(event)" style="max-height:70vh;overflow:auto;padding-right:4px">
        <input type="hidden" name="id" value="${p ? esc(p.id) : ''}">
        <div class="form-grid">
          <div class="field col-2"><label>Product Name <span class="req">*</span></label><input name="name" value="${p ? esc(p.name) : ''}" placeholder="e.g. Velocity Runner" required></div>
          <div class="field"><label>Brand</label><input name="brand" value="${p ? esc(p.brand || '') : 'BABA'}" placeholder="Brand"></div>
          <div class="field"><label>Category <span class="req">*</span></label><select name="category">${catOpts}</select></div>
          <div class="field"><label>Price ₹ <span class="req">*</span></label><input name="price" type="number" min="0" value="${p ? p.price : ''}" placeholder="1999" required></div>
          <div class="field"><label>MRP ₹ (was)</label><input name="mrp" type="number" min="0" value="${p ? p.mrp : ''}" placeholder="2999"></div>
          <div class="field"><label>Stock</label><input name="stock" type="number" min="0" value="${p ? (p.stock ?? 20) : 20}"></div>
          <div class="field"><label>Rating (0–5)</label><input name="rating" type="number" min="0" max="5" step="0.1" value="${p ? (p.rating ?? 4.5) : 4.5}"></div>
          <div class="field"><label>Badge</label>
            <select name="badge">
              <option value="" ${p && !p.badge ? 'selected' : ''}>None</option>
              <option value="new" ${p && p.badge === 'new' ? 'selected' : ''}>New</option>
              <option value="hot" ${p && p.badge === 'hot' ? 'selected' : ''}>Hot</option>
              <option value="sale" ${p && p.badge === 'sale' ? 'selected' : ''}>Sale</option>
            </select></div>
          <div class="field"><label>Emoji icon</label><input name="emoji" value="${p ? esc(p.emoji || '👟') : '👟'}" maxlength="4"></div>
          <div class="field col-2"><label>Sizes (comma separated)</label><input name="sizes" value="${esc(sizes)}"></div>
          <div class="field col-2"><label>Colours (3 hex for the 3D model)</label>
            <div style="display:flex;gap:10px">
              <input name="c0" type="color" value="${colors[0]}" style="height:44px;padding:4px">
              <input name="c1" type="color" value="${colors[1] || '#2a2a2a'}" style="height:44px;padding:4px">
              <input name="c2" type="color" value="${colors[2] || '#ffcf6b'}" style="height:44px;padding:4px">
            </div></div>
          <div class="field col-2"><label>Description</label><textarea name="desc" rows="2" placeholder="Short description">${p ? esc(p.desc || '') : ''}</textarea></div>
          <div class="field col-2"><label>Features (one per line)</label><textarea name="features" rows="3" placeholder="Breathable knit&#10;Cushioned sole">${esc(features)}</textarea></div>
          <div class="field col-2"><label>Product Image (optional — upload or paste URL)</label>
            <div class="img-drop" onclick="document.getElementById('img-file').click()">📷 Click to upload an image (JPG/PNG)</div>
            <input id="img-file" type="file" accept="image/*" class="hide" onchange="BABA.Admin._imgFile(this)">
            <input name="imageUrl" placeholder="…or paste image URL" value="${p && p.image && !p.image.startsWith('data:') ? esc(p.image) : ''}" oninput="BABA.Admin._imgUrl(this.value)" style="margin-top:8px">
            <div class="img-preview" id="img-preview">${draftImage ? `<img src="${esc(draftImage)}">` : '<span class="muted" style="font-size:12px">Preview</span>'}</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:18px">
          <button type="submit" class="btn btn-primary" style="flex:1">${isEdit ? 'Save Changes' : 'Add Product'}</button>
          <button type="button" class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button>
        </div>
      </form>`);
    return m;
  }

  function _imgFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { UI.toast('Image too large (max 1.5MB)', 'err'); return; }
    const reader = new FileReader();
    reader.onload = () => { draftImage = reader.result; _updatePreview(); };
    reader.readAsDataURL(file);
  }
  function _imgUrl(url) { draftImage = url.trim() || null; _updatePreview(); }
  function _updatePreview() {
    const el = document.getElementById('img-preview');
    if (el) el.innerHTML = draftImage ? `<img src="${esc(draftImage)}">` : '<span class="muted" style="font-size:12px">Preview</span>';
  }

  function _save(e) {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim();
    const price = Number(f.price.value);
    if (!name) { UI.toast('Name is required', 'err'); return false; }
    if (!(price >= 0) || isNaN(price)) { UI.toast('Enter a valid price', 'err'); return false; }

    const id = f.id.value || (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + Date.now().toString().slice(-4));
    const sizes = f.sizes.value.split(',').map(s => s.trim()).filter(Boolean);
    const features = f.features.value.split('\n').map(s => s.trim()).filter(Boolean);
    const mrp = Number(f.mrp.value) || price;

    const prod = {
      id,
      name,
      brand: f.brand.value.trim() || 'BABA',
      category: f.category.value,
      price,
      mrp: Math.max(mrp, price),
      stock: Number(f.stock.value) || 0,
      rating: Math.min(5, Math.max(0, Number(f.rating.value) || 4.5)),
      reviews: (Store.getProduct(id) || {}).reviews || Math.floor(Math.random() * 80 + 20),
      badge: f.badge.value,
      emoji: f.emoji.value || '👟',
      colors: [f.c0.value, f.c1.value, f.c2.value],
      sizes: sizes.length ? sizes : ['UK 7', 'UK 8', 'UK 9'],
      soldOut: (Store.getProduct(id) || {}).soldOut || [],
      desc: f.desc.value.trim(),
      features: features.length ? features : ['Premium quality', 'Comfortable fit'],
    };
    if (draftImage) prod.image = draftImage;

    Store.upsertProduct(prod);
    UI.closeModal();
    UI.toast('Product saved ✅', 'ok');
    BABA.App.render();
    return false;
  }

  function _del(id) {
    const p = Store.getProduct(id);
    UI.modal(`
      <h3>Delete product?</h3>
      <p class="muted" style="margin:10px 0 20px">Remove <b>${esc(p ? p.name : id)}</b> from the store? This can't be undone.</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1;background:var(--red);color:#fff" onclick="BABA.Admin._delConfirm('${id}')">Yes, delete</button>
        <button class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button>
      </div>`);
  }
  function _delConfirm(id) { Store.deleteProduct(id); UI.closeModal(); UI.toast('Product deleted'); BABA.App.render(); }

  function _reset() {
    UI.modal(`
      <h3>Reset to sample products?</h3>
      <p class="muted" style="margin:10px 0 20px">This replaces all products with the original 12 samples. Your custom products will be removed.</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="BABA.Admin._resetConfirm()">Reset</button>
        <button class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button>
      </div>`);
  }
  function _resetConfirm() { Store.resetProducts(); UI.closeModal(); UI.toast('Products reset to samples', 'ok'); BABA.App.render(); }

  return {
    page,
    _login, _logout, _new, _edit, _save, _del, _delConfirm, _reset, _resetConfirm,
    _imgFile, _imgUrl,
  };
})();
