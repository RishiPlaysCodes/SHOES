/* ===================================================================
   BABA FOOTWEAR — Store Manager (Admin)
   Tabs: Products · Orders (realtime) · Delivery Partners
   • CONNECTED mode: logs in with Supabase email/password; products,
     orders & partners are shared for everyone; images go to Supabase
     Storage; new orders arrive live and can be assigned to a delivery
     partner (who is messaged on WhatsApp).
   • DEMO mode: passcode gate + localStorage (for testing before setup).
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Admin = (function () {
  const Store = BABA.Store, UI = BABA.UI, Backend = BABA.Backend;
  const { money, esc } = UI;

  const state = { tab: 'products' };
  let draftImage = null;
  let unsub = null;

  const ORDER_STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

  /* ---------------- route entry ---------------- */
  function page() {
    const html = `<section class="section"><div class="container"><div id="admin-root">
      <div class="empty-state"><div class="spinner"></div><p style="margin-top:12px">Loading…</p></div>
    </div></div></section>`;
    return {
      html,
      mount() {
        renderRoot();
        // live refresh of admin tables when data changes (incl. realtime orders)
        unsub = Store.on(() => { if (document.getElementById('admin-root')) renderRoot(true); });
        return () => { if (unsub) unsub(); unsub = null; };
      }
    };
  }

  async function renderRoot(silent) {
    const root = document.getElementById('admin-root');
    if (!root) return;
    let admin = false;
    try { admin = await Store.isAdmin(); } catch (e) {}
    if (!admin) { root.innerHTML = gateHTML(); return; }
    root.innerHTML = dashboardHTML();
  }

  /* ---------------- login gate ---------------- */
  function gateHTML() {
    const live = Backend.LIVE;
    return `<div class="admin-gate panel">
      <div style="font-size:52px">🔐</div>
      <h2 style="font-size:26px;margin:8px 0">Store Manager</h2>
      <p class="muted" style="margin-bottom:20px">${live ? 'Sign in with your owner account.' : 'Enter the passcode to manage the store.'}</p>
      <form onsubmit="return BABA.Admin._login(event)">
        ${live ? `<div class="field" style="text-align:left"><label>Email</label>
          <input name="email" type="email" placeholder="owner@email.com" value="${esc(BABA.CONFIG.ADMIN_EMAIL || '')}" autofocus></div>` : ''}
        <div class="field" style="text-align:left"><label>${live ? 'Password' : 'Passcode'}</label>
          <input name="pass" type="password" placeholder="${live ? 'Your password' : 'Enter passcode'}" ${live ? '' : 'autofocus'}>
          <div class="err-msg" id="gate-err"></div>
        </div>
        <button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" id="gate-btn">Unlock</button>
      </form>
      ${live
        ? `<p class="muted" style="font-size:12px;margin-top:16px">🟢 Connected to Supabase. Create the owner user in Supabase → Authentication.</p>`
        : `<p class="muted" style="font-size:12px;margin-top:16px">🟡 Demo mode. Passcode: <b>${esc(BABA.CONFIG.DEMO_PASSCODE || 'baba123')}</b> · connect Supabase to go live (see README).</p>`}
    </div>`;
  }
  async function _login(e) {
    e.preventDefault();
    const f = e.target;
    const email = f.email ? f.email.value.trim() : '';
    const pass = f.pass.value;
    const btn = document.getElementById('gate-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; }
    try {
      await Store.login(email, pass);
      UI.toast('Welcome back, boss 👋', 'ok');
      renderRoot();
    } catch (err) {
      const el = document.getElementById('gate-err'); if (el) el.textContent = err.message || 'Login failed';
      UI.toast(err.message || 'Login failed', 'err');
      if (btn) { btn.disabled = false; btn.textContent = 'Unlock'; }
    }
    return false;
  }
  async function _logout() { await Store.logout(); UI.toast('Logged out'); location.hash = '#/'; }

  /* ---------------- dashboard shell ---------------- */
  function dashboardHTML() {
    const tabBtn = (id, label) => `<button class="chip ${state.tab === id ? 'active' : ''}" onclick="BABA.Admin._tab('${id}')">${label}</button>`;
    return `
      <div class="admin-head">
        <div><div class="eyebrow">⚙️ Store Manager ${Backend.LIVE ? '· 🟢 Live' : '· 🟡 Demo'}</div><h2>Dashboard</h2></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-outline" onclick="BABA.Admin._logout()">Logout</button>
        </div>
      </div>
      ${statsHTML()}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 22px">
        ${tabBtn('products', '📦 Products')}
        ${tabBtn('orders', '🧾 Orders')}
        ${tabBtn('partners', '🛵 Delivery Partners')}
      </div>
      <div id="admin-tab">${tabHTML()}</div>`;
  }

  function statsHTML() {
    const products = Store.getProducts(), orders = Store.getOrders();
    const revenue = orders.reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);
    const pending = orders.filter(o => o.status === 'new').length;
    return `<div class="features" style="margin-bottom:22px">
      <div class="feature"><div class="fi">📦</div><div><h4>${products.length}</h4><p>Products</p></div></div>
      <div class="feature"><div class="fi">🧾</div><div><h4>${orders.length}</h4><p>Orders${pending ? ` · ${pending} new` : ''}</p></div></div>
      <div class="feature"><div class="fi">💰</div><div><h4>${money(revenue)}</h4><p>Revenue</p></div></div>
      <div class="feature"><div class="fi">🛵</div><div><h4>${Store.getPartners().length}</h4><p>Partners</p></div></div>
    </div>`;
  }

  function _tab(id) { state.tab = id; const el = document.getElementById('admin-tab'); if (el) el.innerHTML = tabHTML(); }

  function tabHTML() {
    if (state.tab === 'orders') return ordersHTML();
    if (state.tab === 'partners') return partnersHTML();
    return productsHTML();
  }

  /* ---------------- PRODUCTS tab ---------------- */
  function productsHTML() {
    const products = Store.getProducts();
    const rows = products.map(p => `
      <tr>
        <td><div class="admin-thumb">${UI.media(p)}</div></td>
        <td><strong>${esc(p.name)}</strong><br><span class="muted" style="font-size:12px">${esc(p.id)}</span></td>
        <td>${esc((BABA.CATEGORIES.find(c => c.id === p.category) || {}).name || p.category)}</td>
        <td>${money(p.price)}<br><span class="muted" style="font-size:12px;text-decoration:line-through">${money(p.mrp)}</span></td>
        <td>${p.stock ?? 0}</td>
        <td><div class="tbl-actions">
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._edit('${esc(p.id)}')">✏️</button>
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._del('${esc(p.id)}')">🗑</button>
        </div></td>
      </tr>`).join('');
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px">
        <h3>Products (${products.length})</h3>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" onclick="BABA.Admin._new()">＋ Add Product</button>
          <button class="btn btn-ghost" onclick="BABA.Admin._reset()">↺ Reset samples</button>
        </div>
      </div>
      <div style="overflow-x:auto"><table class="admin-table">
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="6" class="muted" style="text-align:center;padding:24px">No products yet.</td></tr>`}</tbody>
      </table></div>`;
  }

  /* ---------------- ORDERS tab ---------------- */
  function ordersHTML() {
    const orders = Store.getOrders();
    const partners = Store.getPartners();
    if (!orders.length) return `<div class="empty-state"><div class="em">🧾</div><h3>No orders yet</h3><p>New orders will appear here in real-time.</p></div>`;

    const partnerOpts = (sel) => `<option value="">— assign —</option>` +
      partners.filter(p => p.active !== false).map(p => `<option value="${esc(p.id)}" ${sel === p.id ? 'selected' : ''}>${esc(p.name)} (${esc(p.phone)})</option>`).join('');
    const statusOpts = (sel) => ORDER_STATUSES.map(s => `<option value="${s}" ${sel === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('');

    const rows = orders.map(o => {
      const a = o.address || {};
      const itemsTxt = (o.items || []).map(i => `${esc(i.name)} (${esc(i.size)}) ×${i.qty}`).join(', ');
      return `<tr>
        <td><strong>${esc(o.id)}</strong><br><span class="muted" style="font-size:11px">${new Date(o.date).toLocaleString()}</span></td>
        <td>${esc(o.customer.name)}<br><span class="muted" style="font-size:12px">${esc(o.customer.phone)}</span></td>
        <td style="max-width:220px;font-size:12px">${itemsTxt}<br><span class="muted">${esc(a.line || '')}, ${esc(a.city || '')} - ${esc(a.pincode || '')}</span></td>
        <td>${money(o.totals.total)}<br><span class="muted" style="font-size:11px">${(o.payment || '').toUpperCase()}</span></td>
        <td><select onchange="BABA.Admin._status('${esc(o.id)}',this.value)" style="padding:6px 8px;border-radius:8px;background:var(--surface-2);border:1px solid var(--line);color:var(--text)">${statusOpts(o.status || 'new')}</select></td>
        <td>
          <select id="pa-${esc(o.id)}" style="padding:6px 8px;border-radius:8px;background:var(--surface-2);border:1px solid var(--line);color:var(--text);max-width:150px">${partnerOpts(o.partner_id)}</select>
          <button class="btn btn-primary btn-sm" style="margin-top:6px;width:100%" onclick="BABA.Admin._assign('${esc(o.id)}')">📲 Assign & WhatsApp</button>
          ${o.partner ? `<div class="muted" style="font-size:11px;margin-top:4px">✅ ${esc(o.partner.name)}</div>` : ''}
        </td>
      </tr>`;
    }).join('');

    const noPartners = partners.length === 0
      ? `<p class="muted" style="font-size:13px;margin-bottom:12px">💡 Add delivery partners in the "Delivery Partners" tab first — then you can assign orders to them and WhatsApp them the details in one click.</p>` : '';

    return `<h3 style="margin-bottom:14px">Orders (${orders.length})</h3>
      ${noPartners}
      <div style="overflow-x:auto"><table class="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items / Address</th><th>Total</th><th>Status</th><th>Delivery Partner</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }

  function _status(id, status) { Store.updateOrder(id, { status }); UI.toast('Status → ' + status); }

  function _assign(orderId) {
    const sel = document.getElementById('pa-' + orderId);
    const partnerId = sel ? sel.value : '';
    if (!partnerId) { UI.toast('Pick a delivery partner first', 'err'); return; }
    const partner = Store.getPartners().find(p => p.id === partnerId);
    const order = Store.getOrder(orderId);
    if (!partner || !order) { UI.toast('Not found', 'err'); return; }
    Store.updateOrder(orderId, { partner_id: partner.id, partner: { name: partner.name, phone: partner.phone }, status: 'confirmed' });
    // open WhatsApp to the partner with the full order details pre-filled
    const link = Backend.partnerWhatsAppLink(partner, order);
    window.open(link, '_blank');
    UI.toast('Order assigned to ' + partner.name + ' 🛵', 'ok');
  }

  /* ---------------- PARTNERS tab ---------------- */
  function partnersHTML() {
    const partners = Store.getPartners();
    const rows = partners.map(p => `
      <tr>
        <td><strong>${esc(p.name)}</strong></td>
        <td>${esc(p.phone)}</td>
        <td>${esc(p.area || '—')}</td>
        <td>${p.active !== false ? '<span style="color:var(--green)">Active</span>' : '<span class="muted">Inactive</span>'}</td>
        <td><div class="tbl-actions">
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._editPartner('${esc(p.id)}')">✏️</button>
          <button class="btn btn-ghost btn-sm" onclick="BABA.Admin._delPartner('${esc(p.id)}')">🗑</button>
        </div></td>
      </tr>`).join('');
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:10px">
        <h3>Delivery Partners (${partners.length})</h3>
        <button class="btn btn-primary" onclick="BABA.Admin._newPartner()">＋ Add Partner</button>
      </div>
      <p class="muted" style="font-size:13px;margin-bottom:14px">Add your delivery people here. When you assign an order to one, they instantly get a WhatsApp with the customer's address, items & total. Add them anytime in the future.</p>
      <div style="overflow-x:auto"><table class="admin-table">
        <thead><tr><th>Name</th><th>WhatsApp</th><th>Area</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="muted" style="text-align:center;padding:24px">No partners yet. Add one to enable one-click delivery assignment.</td></tr>`}</tbody>
      </table></div>`;
  }

  function _newPartner() { openPartnerForm(null); }
  function _editPartner(id) { openPartnerForm(Store.getPartners().find(p => p.id === id)); }
  function openPartnerForm(p) {
    UI.modal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3>${p ? '✏️ Edit Partner' : '＋ Add Delivery Partner'}</h3>
        <button class="icon-btn" onclick="BABA.UI.closeModal()">✕</button>
      </div>
      <form onsubmit="return BABA.Admin._savePartner(event)">
        <input type="hidden" name="id" value="${p ? esc(p.id) : ''}">
        <div class="field"><label>Name <span class="req">*</span></label><input name="name" value="${p ? esc(p.name) : ''}" placeholder="e.g. Raju" required></div>
        <div class="field" style="margin-top:12px"><label>WhatsApp number <span class="req">*</span></label><input name="phone" value="${p ? esc(p.phone) : ''}" placeholder="e.g. 919812345678 (with country code)" required></div>
        <div class="field" style="margin-top:12px"><label>Area (optional)</label><input name="area" value="${p ? esc(p.area || '') : ''}" placeholder="e.g. South Delhi"></div>
        <label class="filter-opt" style="margin-top:12px"><input type="checkbox" name="active" ${!p || p.active !== false ? 'checked' : ''}> Active (available for assignments)</label>
        <div style="display:flex;gap:10px;margin-top:18px">
          <button type="submit" class="btn btn-primary" style="flex:1">${p ? 'Save' : 'Add Partner'}</button>
          <button type="button" class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button>
        </div>
      </form>`);
  }
  async function _savePartner(e) {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim(), phone = f.phone.value.replace(/[^\d]/g, '');
    if (!name || phone.length < 10) { UI.toast('Enter a valid name & WhatsApp number (with country code)', 'err'); return false; }
    const partner = { id: f.id.value || undefined, name, phone, area: f.area.value.trim(), active: f.active.checked };
    try { await Store.savePartner(partner); UI.closeModal(); UI.toast('Partner saved ✅', 'ok'); }
    catch (err) { UI.toast('Save failed: ' + err.message, 'err'); }
    return false;
  }
  function _delPartner(id) {
    const p = Store.getPartners().find(x => x.id === id);
    UI.modal(`<h3>Remove partner?</h3>
      <p class="muted" style="margin:10px 0 20px">Remove <b>${esc(p ? p.name : id)}</b> from delivery partners?</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1;background:var(--red);color:#fff" onclick="BABA.Admin._delPartnerConfirm('${esc(id)}')">Remove</button>
        <button class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button></div>`);
  }
  function _delPartnerConfirm(id) { Store.removePartner(id); UI.closeModal(); UI.toast('Partner removed'); }

  /* ---------------- product form ---------------- */
  function _new() { openForm(null); }
  function _edit(id) { openForm(Store.getProduct(id)); }

  function openForm(p) {
    const isEdit = !!p;
    draftImage = p && p.image ? p.image : null;
    const catOpts = BABA.CATEGORIES.map(c => `<option value="${c.id}" ${p && p.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
    const colors = (p && p.colors && p.colors.length) ? p.colors : ['#e2502b', '#2a2a2a', '#ffcf6b'];
    const sizes = (p && p.sizes) ? p.sizes.join(', ') : 'UK 6, UK 7, UK 8, UK 9, UK 10';
    const features = (p && p.features) ? p.features.join('\n') : '';

    UI.modal(`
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
          <div class="field col-2"><label>Product Photo (upload from phone/computer, or paste URL)</label>
            <div class="img-drop" onclick="document.getElementById('img-file').click()">📷 Click to upload a photo (JPG/PNG, max 3MB)</div>
            <input id="img-file" type="file" accept="image/*" class="hide" onchange="BABA.Admin._imgFile(this)">
            <input name="imageUrl" placeholder="…or paste image URL" value="${p && p.image && !p.image.startsWith('data:') ? esc(p.image) : ''}" oninput="BABA.Admin._imgUrl(this.value)" style="margin-top:8px">
            <div class="img-preview" id="img-preview">${draftImage ? `<img src="${esc(draftImage)}">` : '<span class="muted" style="font-size:12px">Preview</span>'}</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:18px">
          <button type="submit" class="btn btn-primary" style="flex:1" id="prod-save">${isEdit ? 'Save Changes' : 'Add Product'}</button>
          <button type="button" class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button>
        </div>
      </form>`);
  }

  async function _imgFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { UI.toast('Photo too large (max 3MB)', 'err'); return; }
    const prev = document.getElementById('img-preview');
    if (prev) prev.innerHTML = '<div class="spinner"></div>';
    try {
      draftImage = await Store.uploadImage(file); // Supabase URL (live) or base64 (demo)
      _updatePreview();
      if (Backend.LIVE) UI.toast('Photo uploaded ✅', 'ok');
    } catch (e) { UI.toast('Upload failed: ' + e.message, 'err'); _updatePreview(); }
  }
  function _imgUrl(url) { draftImage = url.trim() || null; _updatePreview(); }
  function _updatePreview() {
    const el = document.getElementById('img-preview');
    if (el) el.innerHTML = draftImage ? `<img src="${esc(draftImage)}">` : '<span class="muted" style="font-size:12px">Preview</span>';
  }

  async function _save(e) {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim();
    const price = Number(f.price.value);
    if (!name) { UI.toast('Name is required', 'err'); return false; }
    if (!(price >= 0) || isNaN(price)) { UI.toast('Enter a valid price', 'err'); return false; }

    const existing = Store.getProduct(f.id.value) || {};
    const id = f.id.value || (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + Date.now().toString().slice(-4));
    const sizes = f.sizes.value.split(',').map(s => s.trim()).filter(Boolean);
    const features = f.features.value.split('\n').map(s => s.trim()).filter(Boolean);
    const mrp = Number(f.mrp.value) || price;

    const prod = {
      id, name,
      brand: f.brand.value.trim() || 'BABA',
      category: f.category.value,
      price, mrp: Math.max(mrp, price),
      stock: Number(f.stock.value) || 0,
      rating: Math.min(5, Math.max(0, Number(f.rating.value) || 4.5)),
      reviews: existing.reviews || Math.floor(Math.random() * 80 + 20),
      badge: f.badge.value,
      emoji: f.emoji.value || '👟',
      colors: [f.c0.value, f.c1.value, f.c2.value],
      sizes: sizes.length ? sizes : ['UK 7', 'UK 8', 'UK 9'],
      soldOut: existing.soldOut || [],
      desc: f.desc.value.trim(),
      features: features.length ? features : ['Premium quality', 'Comfortable fit'],
    };
    if (draftImage) prod.image = draftImage;

    const btn = document.getElementById('prod-save');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try { await Store.upsertProduct(prod); UI.closeModal(); UI.toast('Product saved ✅', 'ok'); }
    catch (err) { UI.toast('Save failed: ' + err.message, 'err'); if (btn) { btn.disabled = false; btn.textContent = 'Save'; } }
    return false;
  }

  function _del(id) {
    const p = Store.getProduct(id);
    UI.modal(`<h3>Delete product?</h3>
      <p class="muted" style="margin:10px 0 20px">Remove <b>${esc(p ? p.name : id)}</b> from the store? This can't be undone.</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1;background:var(--red);color:#fff" onclick="BABA.Admin._delConfirm('${esc(id)}')">Yes, delete</button>
        <button class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button></div>`);
  }
  function _delConfirm(id) { Store.deleteProduct(id); UI.closeModal(); UI.toast('Product deleted'); }

  function _reset() {
    UI.modal(`<h3>Reset to sample products?</h3>
      <p class="muted" style="margin:10px 0 20px">This replaces all products with the original samples. Your custom products will be removed.</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="BABA.Admin._resetConfirm()">Reset</button>
        <button class="btn btn-ghost" onclick="BABA.UI.closeModal()">Cancel</button></div>`);
  }
  function _resetConfirm() { Store.resetProducts(); UI.closeModal(); UI.toast('Products reset to samples', 'ok'); }

  return {
    page,
    _login, _logout, _tab,
    _new, _edit, _save, _del, _delConfirm, _reset, _resetConfirm, _imgFile, _imgUrl,
    _status, _assign,
    _newPartner, _editPartner, _savePartner, _delPartner, _delPartnerConfirm,
  };
})();
