/* ===================================================================
   BABA FOOTWEAR — Backend data layer
   -------------------------------------------------------------------
   One abstraction over TWO modes:
     • CONNECTED  — Supabase (products, orders, delivery partners,
                    image storage, auth, realtime). Shared for everyone.
     • DEMO       — browser localStorage (works with zero setup).
   The rest of the app never needs to know which mode is active.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Backend = (function () {
  const cfg = BABA.CONFIG || {};
  const CONNECTED = BABA.isBackendConfigured() && typeof window.supabase !== 'undefined';
  let sb = null;
  if (CONNECTED) {
    try { sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY); }
    catch (e) { console.warn('Supabase init failed, using demo mode', e); }
  }
  const LIVE = !!sb;

  /* ---------- localStorage helpers (demo mode) ---------- */
  const LS = {
    products: 'baba_products_v1',
    orders: 'baba_orders_v1',
    partners: 'baba_partners_v1',
    admin: 'baba_admin_v1',
  };
  const read = (k, f) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- row <-> product mapping (Supabase columns are snake_case) ---------- */
  function rowToProduct(r) {
    return {
      id: r.id, name: r.name, brand: r.brand, category: r.category,
      price: Number(r.price) || 0, mrp: Number(r.mrp) || 0,
      rating: Number(r.rating) || 4.5, reviews: Number(r.reviews) || 0,
      badge: r.badge || '', stock: Number(r.stock) || 0, emoji: r.emoji || '👟',
      image: r.image || '', colors: r.colors || [], sizes: r.sizes || [],
      soldOut: r.sold_out || [], desc: r.description || '', features: r.features || [],
    };
  }
  function productToRow(p) {
    return {
      id: p.id, name: p.name, brand: p.brand, category: p.category,
      price: p.price, mrp: p.mrp, rating: p.rating, reviews: p.reviews,
      badge: p.badge, stock: p.stock, emoji: p.emoji, image: p.image || '',
      colors: p.colors || [], sizes: p.sizes || [], sold_out: p.soldOut || [],
      description: p.desc || '', features: p.features || [],
    };
  }

  /* ============================ PRODUCTS ============================ */
  async function fetchProducts() {
    if (LIVE) {
      const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false });
      if (error) { console.warn('fetchProducts', error.message); return read(LS.products, null) || seedDefaults(); }
      const list = (data || []).map(rowToProduct);
      write(LS.products, list); // mirror for instant next load
      return list.length ? list : seedDefaults(true);
    }
    return read(LS.products, null) || seedDefaults();
  }
  function seedDefaults(pushRemote) {
    const list = JSON.parse(JSON.stringify(BABA.DEFAULT_PRODUCTS || []));
    write(LS.products, list);
    if (pushRemote && LIVE) { list.forEach(p => saveProduct(p).catch(() => {})); }
    return list;
  }
  async function saveProduct(p) {
    if (LIVE) {
      const { error } = await sb.from('products').upsert(productToRow(p));
      if (error) throw new Error(error.message);
    } else {
      const list = read(LS.products, []) || [];
      const i = list.findIndex(x => x.id === p.id);
      if (i >= 0) list[i] = p; else list.unshift(p);
      write(LS.products, list);
    }
  }
  async function removeProduct(id) {
    if (LIVE) { const { error } = await sb.from('products').delete().eq('id', id); if (error) throw new Error(error.message); }
    else write(LS.products, (read(LS.products, []) || []).filter(x => x.id !== id));
  }
  async function resetProducts() {
    if (LIVE) {
      // wipe + reseed
      await sb.from('products').delete().neq('id', '___none___');
      for (const p of (BABA.DEFAULT_PRODUCTS || [])) { await saveProduct(p).catch(() => {}); }
    }
    return seedDefaults();
  }

  /* ---------- image upload ---------- */
  // Returns a usable image URL. Supabase Storage when live, base64 in demo.
  async function uploadImage(file) {
    if (LIVE) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = 'products/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      const { error } = await sb.storage.from('product-images').upload(path, file, { cacheControl: '3600', upsert: false });
      if (error) throw new Error(error.message);
      const { data } = sb.storage.from('product-images').getPublicUrl(path);
      return data.publicUrl;
    }
    return await new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
    });
  }

  /* ============================ ORDERS ============================ */
  async function createOrder(order) {
    if (LIVE) {
      const row = {
        id: order.id, customer: order.customer, address: order.address,
        items: order.items, payment: order.payment, totals: order.totals,
        status: 'new', partner_id: null, partner: null,
      };
      const { error } = await sb.from('orders').insert(row);
      if (error) throw new Error(error.message);
    } else {
      const orders = read(LS.orders, []) || [];
      orders.unshift({ ...order, status: 'new' });
      write(LS.orders, orders);
    }
    // fire owner WhatsApp alert (best-effort, both modes)
    try { notifyOwner(order); } catch (e) {}
    return order;
  }
  async function fetchOrders() {
    if (LIVE) {
      const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
      if (error) { console.warn('fetchOrders', error.message); return []; }
      return (data || []).map(o => ({
        id: o.id, date: o.created_at, customer: o.customer, address: o.address,
        items: o.items, payment: o.payment, totals: o.totals, status: o.status,
        partner_id: o.partner_id, partner: o.partner,
      }));
    }
    return read(LS.orders, []) || [];
  }
  async function updateOrder(id, patch) {
    if (LIVE) { const { error } = await sb.from('orders').update(patch).eq('id', id); if (error) throw new Error(error.message); }
    else {
      const orders = read(LS.orders, []) || [];
      const o = orders.find(x => x.id === id); if (o) Object.assign(o, patch);
      write(LS.orders, orders);
    }
  }
  // realtime new-order stream (live only). Returns unsubscribe fn.
  function subscribeOrders(onInsert) {
    if (!LIVE) return () => {};
    const ch = sb.channel('orders-rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        try { onInsert(payload.new); } catch (e) {}
      })
      .subscribe();
    return () => { try { sb.removeChannel(ch); } catch (e) {} };
  }

  /* ======================= DELIVERY PARTNERS ======================= */
  async function fetchPartners() {
    if (LIVE) {
      const { data, error } = await sb.from('delivery_partners').select('*').order('created_at', { ascending: true });
      if (error) { console.warn('fetchPartners', error.message); return read(LS.partners, []) || []; }
      return data || [];
    }
    return read(LS.partners, []) || [];
  }
  async function savePartner(p) {
    if (LIVE) {
      const row = { name: p.name, phone: p.phone, area: p.area || '', active: p.active !== false };
      if (p.id) row.id = p.id;
      const { data, error } = await sb.from('delivery_partners').upsert(row).select();
      if (error) throw new Error(error.message);
      return (data && data[0]) || p;
    }
    const list = read(LS.partners, []) || [];
    if (!p.id) p.id = 'dp-' + Date.now().toString(36);
    const i = list.findIndex(x => x.id === p.id);
    if (i >= 0) list[i] = p; else list.push(p);
    write(LS.partners, list);
    return p;
  }
  async function removePartner(id) {
    if (LIVE) { const { error } = await sb.from('delivery_partners').delete().eq('id', id); if (error) throw new Error(error.message); }
    else write(LS.partners, (read(LS.partners, []) || []).filter(x => x.id !== id));
  }

  /* ============================ AUTH ============================ */
  async function signIn(email, password) {
    if (LIVE) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      return true;
    }
    // demo: password field carries the passcode
    if (password === (cfg.DEMO_PASSCODE || 'baba123')) { write(LS.admin, true); return true; }
    throw new Error('Wrong passcode');
  }
  async function signOut() {
    if (LIVE) { try { await sb.auth.signOut(); } catch (e) {} }
    write(LS.admin, false);
  }
  async function isAdmin() {
    if (LIVE) { const { data } = await sb.auth.getSession(); return !!(data && data.session); }
    return read(LS.admin, false) === true;
  }

  /* ============================ WHATSAPP ============================ */
  const money = (n) => (cfg.CURRENCY || '₹') + Number(n || 0).toLocaleString('en-IN');

  function orderText(order, forPartner) {
    const a = order.address || {};
    const items = (order.items || []).map(i => `• ${i.name} (${i.size}) x${i.qty}`).join('\n');
    const addr = `${a.line || ''}, ${a.city || ''}, ${a.state || ''} - ${a.pincode || ''}${a.landmark ? ' (' + a.landmark + ')' : ''}`;
    const head = forPartner ? `📦 *New Delivery Assigned* — ${cfg.STORE_NAME}` : `🛍️ *New Order!* — ${cfg.STORE_NAME}`;
    return [
      head,
      `Order: ${order.id}`,
      `Customer: ${order.customer.name} (${order.customer.phone})`,
      `Items:\n${items}`,
      `Total: ${money(order.totals.total)} [${(order.payment || '').toUpperCase()}]`,
      `Address: ${addr}`,
    ].join('\n');
  }

  // Owner alert via CallMeBot (free). Fire-and-forget through an <img> to dodge CORS.
  function notifyOwner(order) {
    if (!BABA.isWhatsAppConfigured()) return false;
    const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(cfg.OWNER_WHATSAPP) +
      '&text=' + encodeURIComponent(orderText(order, false)) +
      '&apikey=' + encodeURIComponent(cfg.CALLMEBOT_APIKEY);
    const img = new Image(); img.src = url;
    return true;
  }

  // Deep link the owner taps to WhatsApp the assigned delivery partner.
  function partnerWhatsAppLink(partner, order) {
    const phone = String(partner.phone || '').replace(/[^\d]/g, '');
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(orderText(order, true));
  }

  return {
    LIVE, CONNECTED,
    // products
    fetchProducts, saveProduct, removeProduct, resetProducts, uploadImage,
    // orders
    createOrder, fetchOrders, updateOrder, subscribeOrders,
    // partners
    fetchPartners, savePartner, removePartner,
    // auth
    signIn, signOut, isAdmin,
    // whatsapp
    notifyOwner, partnerWhatsAppLink, orderText,
  };
})();
