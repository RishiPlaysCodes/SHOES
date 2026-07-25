/* ===================================================================
   BABA FOOTWEAR — App router & bootstrap
   Hash-based SPA router. Disposes any active 3D viewer + store
   subscriptions between routes to avoid leaks.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.App = (function () {
  const UI = BABA.UI, Pages = BABA.Pages, Admin = BABA.Admin;
  let cleanup = null; // cleanup fn from the current page's mount()

  function parseHash() {
    const raw = (location.hash || '#/').slice(1);       // "/shop?cat=x"
    const [path, query] = raw.split('?');
    const parts = path.split('/').filter(Boolean);      // ["shop"]
    const params = {};
    if (query) new URLSearchParams(query).forEach((v, k) => (params[k] = v));
    return { parts, params };
  }

  function resolve(parts, params) {
    const [seg, arg] = parts;
    switch (seg) {
      case undefined: return Pages.home();
      case 'shop':     return Pages.shop(params);
      case 'product':  return arg ? Pages.product({ id: arg }) : Pages.notFound();
      case 'cart':     return Pages.cart();
      case 'wishlist': return Pages.wishlist();
      case 'checkout': return Pages.checkout();
      case 'order':    return arg ? Pages.orderConfirm({ id: arg }) : Pages.notFound();
      case 'about':    return Pages.about();
      case 'admin':    return Admin.page();
      default:         return Pages.notFound();
    }
  }

  function render() {
    // run previous cleanup (dispose 3D viewers, listeners)
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) {} }
    cleanup = null;

    const { parts, params } = parseHash();
    let view;
    try {
      view = resolve(parts, params);
    } catch (err) {
      console.error('Route error', err);
      view = Pages.notFound();
    }

    const app = document.getElementById('app');
    app.innerHTML = view.html;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

    UI.renderHeader(); // refresh active nav state

    if (typeof view.mount === 'function') {
      try { cleanup = view.mount() || null; } catch (e) { console.error('mount error', e); }
    }
    UI.closeMobileNav();
  }

  /* ---------- global handlers used by header/footer ---------- */
  function doSearch(e) {
    e.preventDefault();
    const q = (e.target.q.value || '').trim();
    location.hash = '#/shop' + (q ? '?q=' + encodeURIComponent(q) : '');
    return false;
  }
  function subscribe(e) {
    e.preventDefault();
    UI.toast('Subscribed! Watch your inbox 📩', 'ok');
    e.target.reset();
    return false;
  }

  function init() {
    UI.renderFooter();
    window.addEventListener('hashchange', render);
    // keyboard: Esc closes drawer/modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { UI.closeCart(); UI.closeModal(); UI.closeMobileNav(); }
    });
    if (!location.hash) location.hash = '#/';
    render();
  }

  return { init, render, doSearch, subscribe };
})();

document.addEventListener('DOMContentLoaded', BABA.App.init);
