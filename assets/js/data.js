/* ===================================================================
   BABA FOOTWEAR — Sample product catalogue + categories
   Products here are DEFAULTS. The Admin panel can add/edit/remove
   products; user changes are stored in localStorage and take priority.
   =================================================================== */
window.BABA = window.BABA || {};

BABA.CATEGORIES = [
  { id: 'sneakers', name: 'Sneakers',  icon: '👟' },
  { id: 'formal',   name: 'Formal',    icon: '👞' },
  { id: 'sports',   name: 'Sports',    icon: '🏃' },
  { id: 'sandals',  name: 'Sandals',   icon: '🩴' },
  { id: 'boots',    name: 'Boots',     icon: '🥾' },
  { id: 'kids',     name: 'Kids',      icon: '🧒' },
];

// Palette presets used by the 3D viewer's colour customiser
BABA.COLOR_PRESETS = [
  { name: 'Classic White', body: '#f2f2f2', sole: '#ffffff', accent: '#d64545' },
  { name: 'Midnight',      body: '#1c2230', sole: '#0e1119', accent: '#f5b544' },
  { name: 'Flame',         body: '#e2502b', sole: '#2a2a2a', accent: '#ffcf6b' },
  { name: 'Forest',        body: '#2f6b4f', sole: '#efe7d2', accent: '#c9a24b' },
  { name: 'Royal',         body: '#2b3a8f', sole: '#f2f2f2', accent: '#f5b544' },
  { name: 'Blush',         body: '#e59ab0', sole: '#ffffff', accent: '#b3546c' },
];

const std = ['UK 6','UK 7','UK 8','UK 9','UK 10','UK 11'];
const kidSizes = ['UK 8C','UK 9C','UK 10C','UK 11C','UK 12C','UK 13C'];

BABA.DEFAULT_PRODUCTS = [
  {
    id: 'sk-001', name: 'Velocity Runner Pro', category: 'sneakers', brand: 'BABA Active',
    price: 2499, mrp: 3999, rating: 4.7, reviews: 214, badge: 'hot', stock: 40,
    emoji: '👟', colors: ['#e2502b', '#2a2a2a', '#ffcf6b'], sizes: std, soldOut: [],
    desc: 'Feather-light everyday runner with breathable knit upper and responsive cushioning. Built for city streets and long walks alike.',
    features: ['Breathable engineered knit', 'Energy-return foam midsole', 'Anti-slip rubber outsole', 'Weighs just 240g'],
  },
  {
    id: 'sk-002', name: 'Cloud Step Lite', category: 'sneakers', brand: 'BABA Active',
    price: 1899, mrp: 2799, rating: 4.5, reviews: 156, badge: 'new', stock: 32,
    emoji: '👟', colors: ['#f2f2f2', '#2b3a8f', '#d64545'], sizes: std, soldOut: ['UK 11'],
    desc: 'All-day comfort sneaker with memory-foam insole and a minimalist silhouette that pairs with anything.',
    features: ['Memory-foam insole', 'Flexible outsole', 'Padded collar', 'Machine washable'],
  },
  {
    id: 'fm-001', name: 'Oxford Heritage', category: 'formal', brand: 'BABA Signature',
    price: 3299, mrp: 4999, rating: 4.8, reviews: 98, badge: 'sale', stock: 18,
    emoji: '👞', colors: ['#5a3a22', '#1c1c1c', '#7a4a2b'], sizes: std, soldOut: [],
    desc: 'Hand-finished genuine leather oxfords with a timeless brogue detail. Dress up any occasion.',
    features: ['Genuine full-grain leather', 'Cushioned leather insole', 'Goodyear-welt style', 'Non-marking sole'],
  },
  {
    id: 'fm-002', name: 'Executive Loafer', category: 'formal', brand: 'BABA Signature',
    price: 2799, mrp: 3799, rating: 4.6, reviews: 74, badge: '', stock: 22,
    emoji: '👞', colors: ['#2a1a10', '#4a2e1a', '#111111'], sizes: std, soldOut: [],
    desc: 'Slip-on leather loafer with a sleek profile — effortless style for work and evenings.',
    features: ['Soft napa leather', 'Slip-on comfort', 'Memory cushioning', 'Durable TPR sole'],
  },
  {
    id: 'sp-001', name: 'TurboGrip Trainer', category: 'sports', brand: 'BABA Sport',
    price: 2999, mrp: 4499, rating: 4.7, reviews: 187, badge: 'hot', stock: 28,
    emoji: '🏃', colors: ['#111111', '#e2502b', '#3ecf8e'], sizes: std, soldOut: [],
    desc: 'Multi-surface training shoe with lateral support and a grippy outsole for gym and court.',
    features: ['Lateral cage support', 'High-abrasion outsole', 'Breathable mesh', 'Shock-absorb heel'],
  },
  {
    id: 'sp-002', name: 'Marathon Elite', category: 'sports', brand: 'BABA Sport',
    price: 3899, mrp: 5499, rating: 4.9, reviews: 132, badge: 'new', stock: 15,
    emoji: '🏃', colors: ['#2b3a8f', '#ffcf6b', '#f2f2f2'], sizes: std, soldOut: ['UK 6'],
    desc: 'Race-day running shoe with a carbon-style propulsion plate and ultra-light foam.',
    features: ['Propulsion plate', 'Ultra-light foam', 'Seamless upper', 'Reflective detailing'],
  },
  {
    id: 'sd-001', name: 'Comfort Slide', category: 'sandals', brand: 'BABA Casual',
    price: 799, mrp: 1299, rating: 4.4, reviews: 203, badge: 'sale', stock: 60,
    emoji: '🩴', colors: ['#1c2230', '#e2502b', '#2f6b4f'], sizes: std, soldOut: [],
    desc: 'Contoured slide with a soft footbed — the everyday chill-out companion.',
    features: ['Contoured footbed', 'Quick-dry strap', 'Water friendly', 'Ultra-cushioned'],
  },
  {
    id: 'sd-002', name: 'Trekker Sandal', category: 'sandals', brand: 'BABA Casual',
    price: 1299, mrp: 1899, rating: 4.5, reviews: 88, badge: '', stock: 34,
    emoji: '🩴', colors: ['#4a2e1a', '#111111', '#5a3a22'], sizes: std, soldOut: [],
    desc: 'Adjustable strap outdoor sandal with rugged grip for trails and travel.',
    features: ['3-point adjustable strap', 'Rugged outsole', 'Arch support', 'Sweat-resistant'],
  },
  {
    id: 'bt-001', name: 'Ranger Chukka', category: 'boots', brand: 'BABA Signature',
    price: 3599, mrp: 4999, rating: 4.6, reviews: 61, badge: 'new', stock: 12,
    emoji: '🥾', colors: ['#5a3a22', '#2a1a10', '#7a4a2b'], sizes: std, soldOut: [],
    desc: 'Suede-look chukka boot with a cushioned collar and durable lug sole.',
    features: ['Suede-look upper', 'Cushioned ankle collar', 'Lug grip sole', 'All-season ready'],
  },
  {
    id: 'bt-002', name: 'Storm Combat', category: 'boots', brand: 'BABA Signature',
    price: 4299, mrp: 5999, rating: 4.7, reviews: 44, badge: 'hot', stock: 9,
    emoji: '🥾', colors: ['#1c1c1c', '#2a2a2a', '#4a2e1a'], sizes: std, soldOut: ['UK 6','UK 7'],
    desc: 'Water-resistant combat boot built to take on rain, mud and adventure.',
    features: ['Water-resistant upper', 'Padded tongue', 'Speed-lace hooks', 'Rugged lug sole'],
  },
  {
    id: 'kd-001', name: 'Lil Sprint', category: 'kids', brand: 'BABA Junior',
    price: 999, mrp: 1499, rating: 4.8, reviews: 176, badge: 'hot', stock: 45,
    emoji: '🧒', colors: ['#e2502b', '#2b3a8f', '#3ecf8e'], sizes: kidSizes, soldOut: [],
    desc: 'Fun light-up-style kids sneaker with an easy hook-and-loop strap.',
    features: ['Easy hook-and-loop', 'Flexible sole', 'Rounded safe toe', 'Super lightweight'],
  },
  {
    id: 'kd-002', name: 'Tiny Toes Slip-On', category: 'kids', brand: 'BABA Junior',
    price: 749, mrp: 1099, rating: 4.6, reviews: 94, badge: 'new', stock: 50,
    emoji: '🧒', colors: ['#e59ab0', '#f2f2f2', '#2b3a8f'], sizes: kidSizes, soldOut: [],
    desc: 'Easy slip-on for little feet with a cushioned footbed and grippy sole.',
    features: ['Slip-on design', 'Cushioned footbed', 'Non-slip sole', 'Breathable lining'],
  },
];

// Coupons the checkout will accept (client-side demo)
BABA.COUPONS = {
  'BABA10':   { type: 'pct',  value: 10, min: 0,    label: '10% off' },
  'FLAT200':  { type: 'flat', value: 200, min: 1499, label: '₹200 off over ₹1499' },
  'WELCOME15':{ type: 'pct',  value: 15, min: 2000, label: '15% off over ₹2000' },
};

BABA.SHIPPING = { free_over: 999, flat: 79 };
