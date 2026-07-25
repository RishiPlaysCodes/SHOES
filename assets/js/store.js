/* ===================================================================
   BABA FOOTWEAR — State store (localStorage backed)
   Handles: products (default + admin), cart, wishlist, orders.
   Emits 'baba:change' events so the UI can re-render badges/drawer.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Store = (function () {
  const KEYS = {
    products: 'baba_products_v1',
    cart:     'baba_cart_v1',
    wishlist: 'baba_wishlist_v1',
    orders:   'baba_orders_v1',
    admin:    'baba_admin_v1',
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('Store read failed for', key, e);
      return fallback;
    }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { console.warn('Store write failed (quota?)', e); }
  }

  const emitter = new EventTarget();
  function emit(detail) { emitter.dispatchEvent(new CustomEvent('baba:change', { detail })); }

  /* ---------------- Products ---------------- */
  // If admin has never saved products, seed from defaults.
  function getProducts() {
    let list = read(KEYS.products, null);
    if (!Array.isArray(list) || list.length === 0) {
      list = JSON.parse(JSON.stringify(BABA.DEFAULT_PRODUCTS));
      write(KEYS.products, list);
    }
    return list;
  }
  function saveProducts(list) { write(KEYS.products, list); emit({ type: 'products' }); }
  function getProduct(id) { return getProducts().find(p => p.id === id) || null; }

  function upsertProduct(prod) {
    const list = getProducts();
    const idx = list.findIndex(p => p.id === prod.id);
    if (idx >= 0) list[idx] = prod; else list.unshift(prod);
    saveProducts(list);
  }
  function deleteProduct(id) {
    saveProducts(getProducts().filter(p => p.id !== id));
  }
  function resetProducts() {
    write(KEYS.products, JSON.parse(JSON.stringify(BABA.DEFAULT_PRODUCTS)));
    emit({ type: 'products' });
  }

  /* ---------------- Cart ---------------- */
  // cart item: { id, size, color, qty }
  function getCart() { return read(KEYS.cart, []); }
  function saveCart(c) { write(KEYS.cart, c); emit({ type: 'cart' }); }

  function cartKey(it) { return `${it.id}__${it.size}__${it.color}`; }

  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(c => cartKey(c) === cartKey(item));
    if (existing) existing.qty = Math.min(existing.qty + item.qty, 10);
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

  // Enrich cart items with product data + line totals
  function cartDetailed() {
    return getCart().map(it => {
      const p = getProduct(it.id);
      const price = p ? p.price : 0;
      return { ...it, key: cartKey(it), product: p, lineTotal: price * it.qty };
    }).filter(x => x.product);
  }
  function cartSubtotal() { return cartDetailed().reduce((s, x) => s + x.lineTotal, 0); }

  /* ---------------- Wishlist ---------------- */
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

  /* ---------------- Orders ---------------- */
  function getOrders() { return read(KEYS.orders, []); }
  function placeOrder(order) {
    const orders = getOrders();
    orders.unshift(order);
    write(KEYS.orders, orders);
    clearCart();
    emit({ type: 'order' });
    return order;
  }

  /* ---------------- Admin session ---------------- */
  function isAdmin() { return read(KEYS.admin, false) === true; }
  function setAdmin(v) { write(KEYS.admin, !!v); }

  return {
    on: (fn) => { emitter.addEventListener('baba:change', fn); return () => emitter.removeEventListener('baba:change', fn); },
    getProducts, saveProducts, getProduct, upsertProduct, deleteProduct, resetProducts,
    getCart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartDetailed, cartSubtotal, cartKey,
    getWishlist, isWished, toggleWishlist, wishlistCount,
    getOrders, placeOrder,
    isAdmin, setAdmin,
  };
})();
