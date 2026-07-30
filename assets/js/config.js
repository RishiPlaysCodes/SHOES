/* ===================================================================
   BABA FOOTWEAR — Configuration
   -------------------------------------------------------------------
   Fill these in to connect your FREE backend + WhatsApp alerts.
   Until you do, the site keeps working using the browser's local
   storage (demo mode). See README / supabase-setup.sql for steps.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.CONFIG = {
  /* ---- 1) SUPABASE (free backend: products, orders, images) ----
     Get these from  supabase.com  ->  your project  ->  Project Settings
     ->  API.  Paste the "Project URL" and the "anon public" key.        */
  SUPABASE_URL: 'YOUR_SUPABASE_URL',            // e.g. https://abcd1234.supabase.co
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',  // the long "anon public" key

  /* ---- 2) ADMIN LOGIN ----
     When Supabase is connected, log in with the email/password you create
     in Supabase -> Authentication -> Users. This is the owner account.
     (In demo mode, the passcode below is used instead.)                 */
  ADMIN_EMAIL: '',                              // optional hint shown on the login screen
  DEMO_PASSCODE: 'baba123',                     // used only in demo mode (no Supabase)

  /* ---- 3) WHATSAPP ORDER ALERTS (free, via CallMeBot) ----
     Follow README to get a free CallMeBot API key for YOUR number.
     Owner number in international format WITHOUT + or spaces, e.g. 919812345678 */
  OWNER_WHATSAPP: '',                           // your WhatsApp number (gets order alerts)
  CALLMEBOT_APIKEY: '',                         // your free CallMeBot API key

  /* ---- 4) STORE INFO (used in WhatsApp messages) ---- */
  STORE_NAME: 'BABA FOOTWEAR',
  CURRENCY: '₹',
};

/* True only when real Supabase credentials have been filled in. */
BABA.isBackendConfigured = function () {
  var c = BABA.CONFIG;
  return !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY &&
    c.SUPABASE_URL.indexOf('http') === 0 &&
    c.SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
    c.SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY');
};

/* True when owner WhatsApp alerts can be sent. */
BABA.isWhatsAppConfigured = function () {
  var c = BABA.CONFIG;
  return !!(c.OWNER_WHATSAPP && c.CALLMEBOT_APIKEY);
};
