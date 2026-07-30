/* ===================================================================
   BABA FOOTWEAR — State store
   In-memory cache over BABA.Backend (Supabase or localStorage).
   • Synchronous getters (getProducts/getOrders/…) read the cache so
     the UI code stays simple.
   • hydrate() pulls fresh data from the backend and re-renders.
   • Writes update the cache optimistically, then persist in background.
   • Cart & wishlist stay local to the browser (per-visitor).
   Emits 'baba:change' so the UI refreshes.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Store = (function () {
  const Backend = BABA.Backend;
  const KEYS = { cart: 'baba_cart_v1', wishlist: 'baba_wishlist_v1' };

  const read = (k, f) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const emitter = new EventTarget();
  const emit = (detail) => emitter.dispatchEvent(new CustomEvent('baba:change', { detail }));

  // ----- in-memory cache (instant paint from localStorage mirror) -----
  const cache = {
    products: read('baba_products_v1', null) || JSON.parse(JSON.stringify(BABA.DEFAULT_PRODUCTS || [])),
    orders: read('baba_orders_v1', []) || [],
    partners: read('baba_partners_v1', []) || [],
  };
  let hydrated = false;

  function toastErr(msg) { if (BABA.UI && BABA.UI.toast) BABA.UI.toast(msg, 'err'); }

  /* ---------------- hydrate from backend ---------------- */
  async function hydrate() {
    try {
      const [products, orders, partners] = await Promise.all([
        Backend.fetchProducts(), Backend.fetchOrders(), Backend.fetchPartners(),
      ]);
      if (Array.isArray(products) && products.length) cache.products = products;
      cache.orders = Array.isArray(orders) ? orders : [];
      cache.partners = Array.isArray(partners) ? partners : [];
      hydrated = true;
      emit({ type: 'hydrate' });
    } catch (e) {
      console.warn('hydrate failed', e);
    }
  }
  async function refreshOrders() {
    try { cache.orders = await Backend.fetchOrders(); emit({ type: 'orders' }); } catch (e) {}
  }
  async function refreshProducts() {
    try { const p = await Backend.fetchProducts(); if (Array.isArray(p)) cache.products = p; emit({ type: 'products' }); } catch (e) {}
  }
  async function refreshPartners() {
    try { cache.partners = await Backend.fetchPartners(); emit({ type: 'partners' }); } catch (e) {}
  }

  /* ---------------- products ---------------- */
  function getProducts() { return cache.products; }
  function getProduct(id) { return cache.products.find(p => p.id === id) || null; }

  async function upsertProduct(prod) {
    const i = cache.products.findIndex(p => p.id === prod.id);
    if (i >= 0) cache.products[i] = prod; else cache.products.unshift(prod);
    emit({ type: 'products' });
    try { await Backend.saveProduct(prod); } catch (e) { toastErr('Save failed: ' + e.message); await refreshProducts(); }
  }
  async function deleteProduct(id) {
    cache.products = cache.products.filter(p => p.id !== id);
    emit({ type: 'products' });
    try { await Backend.removeProduct(id); } catch (e) { toastErr('Delete failed: ' + e.message); await refreshProducts(); }
  }
  async function resetProducts() {
    try { const list = await Backend.resetProducts(); if (Array.isArray(list)) cache.products = list; }
    catch (e) { toastErr('Reset failed: ' + e.message); }
    emit({ type: 'products' });
  }
  async function uploadImage(file) { return Backend.uploadImage(file); }

  /* ---------------- cart ---------------- */
  function getCart() { return read(KEYS.cart, []); }
  function saveCart(c) { write(KEYS.cart, c); emit({ type: 'cart' }); }
  function cartKey(it) { return `${it.id}__${it.size}__${it.color}`; }

  function addToCart(item) {
    const cart = getCart();
    const ex = cart.find(c => cartKey(c) === cartKey(item));
    if (ex) ex.qty = Math.min(ex.qty + item.qty, 10);
    else cart.push({ ...item, qty: Math.min(item.qty, 10) });
    saveCart(cart);
  }
  function updateQty(key, qty) {
    const cart = getCart();
    const it = cart.find(c => cartKey(c) === key);
    if (!it) return;
    it.qty = qty;
    saveCart(cart.filter(c => c.qty > 0));
  }
  function removeFromCart(key) { saveCart(getCart().filter(c => cartKey(c) !== key)); }
  function clearCart() { saveCart([]); }
  function cartCount() { return getCart().reduce((n, c) => n + c.qty, 0); }
  function cartDetailed() {
    return getCart().map(it => {
      const p = getProduct(it.id);
      return { ...it, key: cartKey(it), product: p, lineTotal: (p ? p.price : 0) * it.qty };
    }).filter(x => x.product);
  }
  function cartSubtotal() { return cartDetailed().reduce((s, x) => s + x.lineTotal, 0); }

  /* ---------------- wishlist ---------------- */
  function getWishlist() { return read(KEYS.wishlist, []); }
  function isWished(id) { return getWishlist().includes(id); }
  function toggleWishlist(id) {
    const w = getWishlist();
    const i = w.indexOf(id);
    if (i >= 0) w.splice(i, 1); else w.push(id);
    write(KEYS.wishlist, w); emit({ type: 'wishlist' });
    return w.includes(id);
  }
  function wishlistCount() { return getWishlist().length; }

  /* ---------------- orders ---------------- */
  function getOrders() { return cache.orders; }
  function getOrder(id) { return cache.orders.find(o => o.id === id) || null; }
  async function placeOrder(order) {
    try { await Backend.createOrder(order); }
    catch (e) { toastErr('Order save failed: ' + e.message); throw e; }
    cache.orders.unshift({ ...order, status: 'new' });
    clearCart();
    emit({ type: 'order' });
    return order;
  }
  async function updateOrder(id, patch) {
    const o = cache.orders.find(x => x.id === id);
    if (o) Object.assign(o, patch);
    emit({ type: 'orders' });
    try { await Backend.updateOrder(id, patch); } catch (e) { toastErr('Update failed: ' + e.message); }
  }
  // realtime: a new order arrived from the backend
  function ingestRemoteOrder(row) {
    if (!row || cache.orders.some(o => o.id === row.id)) return;
    cache.orders.unshift({
      id: row.id, date: row.created_at, customer: row.customer, address: row.address,
      items: row.items, payment: row.payment, totals: row.totals, status: row.status,
      partner_id: row.partner_id, partner: row.partner,
    });
    emit({ type: 'order', remote: true });
  }

  /* ---------------- delivery partners ---------------- */
  function getPartners() { return cache.partners; }
  async function savePartner(p) {
    const saved = await Backend.savePartner(p);
    const i = cache.partners.findIndex(x => x.id === saved.id);
    if (i >= 0) cache.partners[i] = saved; else cache.partners.push(saved);
    emit({ type: 'partners' });
    return saved;
  }
  async function removePartner(id) {
    cache.partners = cache.partners.filter(x => x.id !== id);
    emit({ type: 'partners' });
    try { await Backend.removePartner(id); } catch (e) { toastErr('Delete failed: ' + e.message); await refreshPartners(); }
  }

  /* ---------------- admin session ---------------- */
  async function isAdmin() { return Backend.isAdmin(); }
  async function login(email, password) { return Backend.signIn(email, password); }
  async function logout() { return Backend.signOut(); }

  return {
    on: (fn) => { emitter.addEventListener('baba:change', fn); return () => emitter.removeEventListener('baba:change', fn); },
    hydrate, refreshOrders, refreshProducts, refreshPartners, isHydrated: () => hydrated,
    getProducts, getProduct, upsertProduct, deleteProduct, resetProducts, uploadImage,
    getCart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartDetailed, cartSubtotal, cartKey,
    getWishlist, isWished, toggleWishlist, wishlistCount,
    getOrders, getOrder, placeOrder, updateOrder, ingestRemoteOrder,
    getPartners, savePartner, removePartner,
    isAdmin, login, logout,
  };
})();
