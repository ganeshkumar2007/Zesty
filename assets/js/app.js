/* ============================================================
   Zesty — application logic, routing, cart, checkout & tracking
   ============================================================ */
(function () {
  'use strict';
  const D = window.ZESTY_DATA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = v => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const load = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* Global image fallback: guarantees no broken images anywhere */
  window.zestyImgFallback = function (img) {
    if (img.dataset.fbApplied) return;
    img.dataset.fbApplied = '1';
    img.src = D.placeholder(img.dataset.label || img.alt || 'Zesty Food');
  };
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') window.zestyImgFallback(e.target);
  }, true);

  function img(src, alt, cls, label) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' +
      (cls ? ' class="' + cls + '"' : '') + ' loading="lazy"' +
      ' data-label="' + esc(label || alt || 'Zesty Food') + '"' +
      ' onerror="zestyImgFallback(this)">';
  }

  const S = {
    view: 'home', restaurantId: null, trackingId: null,
    location: load('zesty_location', D.LOCATIONS[0].name),
    cart: load('zesty_cart', { restaurantId: null, items: {} }),
    addresses: load('zesty_addresses', D.DEFAULT_ADDRESSES),
    selectedAddress: load('zesty_selected_address', D.DEFAULT_ADDRESSES[0].id),
    orders: load('zesty_orders', []),
    filters: { fast: false, rating: false, veg: false, offers: false, range300: false, under300: false },
    sort: 'relevance', category: null, search: '',
    menuSearch: '', vegOnly: false, openSections: {},
    coupon: null, nonVegOnly: false, payment: 'upi', upiApp: 'GPay',
    noContact: false, cookingInstructions: '',
    showAddressForm: false, newTag: 'Home'
  };
  if (!S.cart || typeof S.cart.items !== 'object' || !S.cart.items) S.cart = { restaurantId: null, items: {} };

  const STAGES = [
    { title: 'Order Placed', sub: 'We have received your order and sent it to the restaurant', icon: '✓' },
    { title: 'Restaurant Accepted & Preparing', sub: 'Your food is being freshly prepared', icon: '◔' },
    { title: 'Delivery Partner Picked Up', sub: 'Your delivery partner has collected the order', icon: '✦' },
    { title: 'Out for Delivery', sub: 'Your food is on the way to your doorstep', icon: '➤' },
    { title: 'Delivered!', sub: 'Order delivered · Enjoy your meal!', icon: '★' }
  ];

  let trackTimer = null;
  let pendingAdd = null;
  let toastTimer = null;

  const getRestaurant = id => D.RESTAURANTS.find(r => r.id === id);
  const cartCount = () => Object.values(S.cart.items).reduce((a, b) => a + b, 0);
  const cartItemTotal = () => Object.entries(S.cart.items).reduce((sum, [id, q]) => sum + (D.DISHES[id] ? D.DISHES[id].price * q : 0), 0);
  const icons = {
    star: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="8" cy="18" r="2" fill="#fff"/></svg>',
    sort: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h12M4 12h8M4 17h5M17 5v14m0 0-3-3m3 3 3-3"/></svg>',
    chevDown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 6-6 6 6 6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="#FC8019"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>'
  };

  /* ---------------- TOASTS & MODALS ---------------- */
  function toast(msg, type) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = (type === 'success' ? '<span>✓</span>' : type === 'error' ? '<span>!</span>' : '<span>✦</span>') + '<span>' + esc(msg) + '</span>';
    stack.appendChild(el);
    clearTimeout(toastTimer);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(10px)'; el.style.transition = 'all .25s'; setTimeout(() => el.remove(), 260); }, 2600);
  }
  function openModal(title, body, actions, wide) {
    $('#modalCard').className = 'modal-card' + (wide ? ' wide' : '');
    $('#modalCard').innerHTML =
      '<div class="modal-head"><h3>' + esc(title) + '</h3><button class="modal-close" data-action="close-modal" aria-label="Close">&times;</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      (actions ? '<div class="modal-actions">' + actions + '</div>' : '');
    $('#modalBackdrop').hidden = false;
    document.body.classList.add('modal-open');
  }
  function closeModal() {
    $('#modalBackdrop').hidden = true;
    document.body.classList.remove('modal-open');
  }

  /* ---------------- ROUTER ---------------- */
  function parseHash() {
    const h = (location.hash || '#/').replace(/^#\/?/, '');
    const parts = h.split('/');
    return { view: parts[0] || 'home', id: parts[1] || null };
  }
  function navigate(path) {
    const target = '#' + (path.startsWith('/') ? path : '/' + path);
    if (location.hash === target) { syncView(); render(true); }
    else location.hash = target;
  }
  function syncView() {
    const r = parseHash();
    S.view = r.view;
    S.restaurantId = r.view === 'restaurant' ? r.id : S.restaurantId;
    S.trackingId = r.view === 'tracking' ? r.id : S.trackingId;
    if (trackTimer) { clearInterval(trackTimer); trackTimer = null; }
  }
  function render(scrollTop) {
    const y = window.scrollY;
    syncView();
    const appEl = $('#app');
    switch (S.view) {
      case 'restaurant': appEl.innerHTML = renderRestaurant(); break;
      case 'checkout': appEl.innerHTML = renderCheckout(); break;
      case 'tracking': appEl.innerHTML = renderTracking(); break;
      case 'orders': appEl.innerHTML = renderOrders(); break;
      default: appEl.innerHTML = renderHome();
    }
    updateChrome();
    if (S.view === 'tracking') startTrackingTimer();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
    else window.scrollTo({ top: y, behavior: 'instant' });
  }
  function updateChrome() {
    $('#navLocationLabel').textContent = S.location;
    const n = cartCount();
    [$('#cartBadge'), $('#mobileCartBadge')].forEach(b => {
      b.textContent = n;
      b.hidden = n === 0;
    });
    const map = { home: 'home', restaurant: 'home', checkout: 'cart', tracking: 'orders', orders: 'orders' };
    $$('.bnav-item').forEach(b => b.classList.toggle('active', b.dataset.nav === map[S.view]));
    $('#profileBtn').innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span>' + esc(D.DEMO_USER.name.split(' ')[0]) + '</span>';
  }

  /* ---------------- HOME ---------------- */
  function activeLocationArea() {
    const l = D.LOCATIONS.find(x => x.name === S.location);
    return l ? l.area : 'Trichy';
  }
  function filteredRestaurants() {
    let list = D.RESTAURANTS.slice();
    if (S.category) {
      const cat = D.CATEGORIES.find(c => c.id === S.category);
      const tag = cat ? cat.tag.toLowerCase() : '';
      list = list.filter(r => r.cuisines.join(' ').toLowerCase().includes(tag) ||
        r.menu.some(sec => sec.items.some(id => D.DISHES[id] && D.DISHES[id].name.toLowerCase().includes(tag))));
    }
    if (S.search) {
      const q = S.search.toLowerCase();
      list = list.filter(r => r.name.toLowerCase().includes(q) ||
        r.cuisines.join(' ').toLowerCase().includes(q) ||
        r.locality.toLowerCase().includes(q) ||
        r.menu.some(sec => sec.items.some(id => D.DISHES[id] && D.DISHES[id].name.toLowerCase().includes(q))));
    }
    const f = S.filters;
    if (f.fast) list = list.filter(r => r.deliveryTime <= 25);
    if (f.rating) list = list.filter(r => r.rating >= 4.0);
    if (f.veg) list = list.filter(r => r.pureVeg || r.menu.some(s => s.items.some(i => D.DISHES[i].veg)));
    if (f.offers) list = list.filter(r => !!r.offer);
    if (f.range300) list = list.filter(r => r.costForTwo >= 300 && r.costForTwo <= 600);
    if (f.under300) list = list.filter(r => r.costForTwo < 300);
    switch (S.sort) {
      case 'delivery': list.sort((a, b) => a.deliveryTime - b.deliveryTime); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'cost-low': list.sort((a, b) => a.costForTwo - b.costForTwo); break;
      case 'cost-high': list.sort((a, b) => b.costForTwo - a.costForTwo); break;
    }
    return list;
  }
  function resCard(r) {
    return '<article class="res-card" data-nav="restaurant:' + r.id + '" tabindex="0" role="button" aria-label="' + esc(r.name) + '">' +
      '<div class="res-img">' + img(r.image, r.name, '', r.name) +
        '<div class="discount-badge">' + esc(r.offer) + '</div>' +
        (r.pureVeg ? '<span class="veg-flag" title="Pure Veg"><span class="fm-icon"></span></span>' : '') +
      '</div>' +
      '<div class="res-meta"><span class="rating-pill">' + icons.star + ' ' + r.rating.toFixed(1) +
        '<span class="rating-count">(' + esc(r.ratingCount) + ')</span></span>' +
        '<span class="time-pill">' + icons.clock + ' ' + r.deliveryTime + ' min</span></div>' +
      '<div class="res-name">' + esc(r.name) + '</div>' +
      '<div class="res-cuisines">' + esc(r.cuisines.join(', ')) + '</div>' +
      '<div class="res-locality">' + esc(r.locality) + ' · ' + rupee(r.costForTwo) + ' for two</div>' +
    '</article>';
  }
  function filterBarHTML() {
    const f = S.filters;
    const chips = [
      ['fast', 'Fast Delivery'], ['rating', 'Ratings 4.0+'], ['veg', 'Pure Veg'],
      ['offers', 'Offers'], ['range300', 'Rs. 300-Rs. 600'], ['under300', 'Less than Rs. 300']
    ];
    const sortLabels = { relevance: 'Relevance', delivery: 'Delivery Time', rating: 'Rating', 'cost-low': 'Cost: Low to High', 'cost-high': 'Cost: High to Low' };
    return '<div class="filter-bar" id="filterBar"><div class="container" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;width:100%">' +
      '<div class="dropdown-wrap"><button class="filter-btn ' + (Object.values(f).some(Boolean) ? 'active' : '') + '" data-action="toggle-dropdown" data-target="filtersDropdown">' + icons.sliders + ' Filters</button>' +
        '<div class="dropdown-panel align-left" id="filtersDropdown" hidden><h4>Filters</h4>' +
          chips.map(([k, label]) => '<label class="opt-row"><input type="checkbox" data-filter="' + k + '"' + (f[k] ? ' checked' : '') + '> ' + label + '</label>').join('') +
          '<div class="dd-footer"><button class="btn-sm btn-outline" data-action="clear-filters">CLEAR ALL</button><button class="btn-sm btn-orange" data-action="close-dropdowns">APPLY</button></div>' +
        '</div></div>' +
      chips.slice(0, 3).map(([k, label]) => '<button class="chip ' + (f[k] ? 'selected' : '') + '" data-action="quick-filter" data-filter="' + k + '">' + label + (f[k] ? ' <span class="x">&times;</span>' : '') + '</button>').join('') +
      '<div class="sort-wrap"><button class="filter-btn" data-action="toggle-dropdown" data-target="sortDropdown">' + icons.sort + ' Sort By</button>' +
        '<div class="dropdown-panel" id="sortDropdown" hidden><h4>Sort By</h4>' +
          Object.entries(sortLabels).map(([k, l]) => '<label class="opt-row"><input type="radio" name="sortBy" data-sort="' + k + '"' + (S.sort === k ? ' checked' : '') + '> ' + l + '</label>').join('') +
        '</div></div>' +
      '</div></div>' +
      (Object.entries(f).some(([, v]) => v) || S.category || S.search ?
        '<div class="container active-filters">' +
          (S.category ? '<button class="active-filter-tag" data-action="clear-category">Category: ' + esc((D.CATEGORIES.find(c => c.id === S.category) || {}).name || S.category) + ' <span class="x">&times;</span></button>' : '') +
          (S.search ? '<button class="active-filter-tag" data-action="clear-search">Search: ' + esc(S.search) + ' <span class="x">&times;</span></button>' : '') +
          chips.filter(([k]) => f[k]).map(([k, l]) => '<button class="active-filter-tag" data-action="quick-filter" data-filter="' + k + '">' + l + ' <span class="x">&times;</span></button>').join('') +
          '<button class="filter-btn" style="padding:5px 10px;font-size:11.5px" data-action="clear-filters">Clear all</button>' +
        '</div>' : '');
  }
  function renderHome() {
    const chains = D.RESTAURANTS.filter(r => r.chain);
    const list = filteredRestaurants();
    const area = activeLocationArea();
    return '<div class="hero"><div class="container"><div class="hero-inner">' +
        '<div><span class="hero-eyebrow">✦ Delivering to ' + esc(area) + ', Trichy</span>' +
        '<h1>Craving something <em>delicious</em>?</h1>' +
        '<p>From authentic Chettinad biryani to piping hot pizzas — discover the best of Trichy, delivered to your door in minutes.</p></div>' +
        '<div class="hero-badge"><div class="hb-icon">%</div><div><strong>50% OFF up to ₹100</strong><small>On your first Zesty order · Use WELCOME50</small></div></div>' +
      '</div></div></div>' +

      '<section class="section"><div class="container"><div class="section-head"><h2>What\'s on your mind?<small>Explore by craving</small></h2></div>' +
      '<div class="carousel-wrap"><div class="cat-strip" id="catStrip">' +
        D.CATEGORIES.map(c => '<button class="cat-item ' + (S.category === c.id ? 'active' : '') + '" data-action="select-category" data-cat="' + c.id + '">' +
          '<span class="cat-img-wrap">' + img(c.img, c.name, '', c.name) + '</span><span class="cat-name">' + esc(c.name) + '</span></button>').join('') +
      '</div><button class="carousel-arrow left" data-action="scroll-strip" data-dir="-1" data-target="catStrip" aria-label="Scroll left">' + icons.chevLeft + '</button>' +
      '<button class="carousel-arrow right" data-action="scroll-strip" data-dir="1" data-target="catStrip" aria-label="Scroll right">' + icons.chevRight + '</button></div></div></section>' +

      '<section class="section"><div class="container"><div class="section-head"><h2>Top restaurant chains in ' + esc(area) + '<small>Favourites everyone in Trichy loves</small></h2></div>' +
      '<div class="carousel-wrap"><div class="carousel" id="chainsCarousel">' + chains.map(resCard).join('') + '</div>' +
      '<button class="carousel-arrow left" data-action="scroll-strip" data-dir="-1" data-target="chainsCarousel" aria-label="Scroll left">' + icons.chevLeft + '</button>' +
      '<button class="carousel-arrow right" data-action="scroll-strip" data-dir="1" data-target="chainsCarousel" aria-label="Scroll right">' + icons.chevRight + '</button></div></div></section>' +

      '<div id="restaurantsSection"><div class="container">' + filterBarHTML() +
      '<div class="section-head" style="margin:20px 0 16px"><h2>Restaurants with online food delivery in ' + esc(area) + '<small>' + list.length + ' restaurants available right now</small></h2></div>' +
      (list.length ? '<div class="res-grid">' + list.map(resCard).join('') + '</div>' :
        '<div class="empty-state"><div style="font-size:44px">🍽️</div><h3>No restaurants found</h3><p>Try changing your filters or search to see more delicious options.</p><button class="btn-orange" style="padding:11px 22px;border-radius:10px;font-weight:800" data-action="clear-filters">Clear all filters</button></div>') +
      '</div></div>';
  }

  /* ---------------- RESTAURANT MENU ---------------- */
  function vegIcon(veg) { return '<span class="fm-icon ' + (veg ? '' : 'nonveg') + '" title="' + (veg ? 'Vegetarian' : 'Non-Vegetarian') + '"></span>'; }
  function dishHTML(id) {
    const d = D.DISHES[id];
    if (!d) return '';
    const qty = S.cart.restaurantId === S.currentRestaurantId ? (S.cart.items[id] || 0) : 0;
    return '<div class="dish-row" data-dish="' + id + '">' +
      '<div class="dish-info">' + vegIcon(d.veg) +
        (d.bestseller ? '<span class="bestseller">★ Bestseller</span>' : '') +
        '<div class="dish-name">' + esc(d.name) + '</div>' +
        '<div><span class="dish-price">' + rupee(d.price) + '</span><span class="dish-rating">' + icons.star + ' ' + d.rating.toFixed(1) + '</span></div>' +
        '<div class="dish-desc">' + esc(d.desc) + '</div>' +
      '</div>' +
      '<div class="dish-media">' + img(d.img, d.name, 'dish-img', d.name) +
        (qty > 0 ? '<div class="qty-stepper"><button data-action="dec" data-id="' + id + '" aria-label="Remove one">−</button><span>' + qty + '</span><button data-action="inc" data-id="' + id + '" aria-label="Add one">+</button></div>' :
          '<button class="add-btn" data-action="add" data-id="' + id + '">ADD +</button>') +
      '</div></div>';
  }
  function renderRestaurant() {
    const r = getRestaurant(S.restaurantId);
    if (!r) return '<div class="container empty-state"><h3>Restaurant not found</h3><button class="btn-orange" style="padding:10px 20px;border-radius:9px;font-weight:800" data-action="go-home">Back to Home</button></div>';
    S.currentRestaurantId = r.id;
    const q = S.menuSearch.trim().toLowerCase();
    const sections = r.menu.map((sec, i) => {
      let ids = sec.items.filter(id => {
        const d = D.DISHES[id];
        if (!d) return false;
        if (S.vegOnly && !d.veg) return false;
        if (S.nonVegOnly && d.veg) return false;
        if (q && !d.name.toLowerCase().includes(q) && !d.desc.toLowerCase().includes(q)) return false;
        return true;
      });
      if (!ids.length) return '';
      const open = q || S.vegOnly || S.nonVegOnly ? true : (S.openSections[r.id + '-' + i] !== undefined ? S.openSections[r.id + '-' + i] : i === 0);
      return '<div class="accordion ' + (open ? 'open' : '') + '">' +
        '<button class="accordion-head" data-action="toggle-accordion" data-index="' + i + '">' +
          '<h3>' + esc(sec.title) + '<span class="acc-sub">(' + ids.length + ')</span></h3>' + icons.chevDown +
        '</button>' +
        (open ? '<div class="accordion-body">' + ids.map(dishHTML).join('') + '</div>' : '') +
      '</div>';
    }).filter(Boolean);

    const inCart = S.cart.restaurantId === r.id ? cartCount() : 0;
    const subTotal = S.cart.restaurantId === r.id ? cartItemTotal() : 0;
    return '<div class="container">' +
      '<div class="breadcrumb"><a href="#/" data-nav="home">Home</a><span class="sep">/</span><a href="#/" data-nav="home">' + esc(activeLocationArea()) + '</a><span class="sep">/</span><span class="current">' + esc(r.name) + '</span></div>' +

      '<div class="res-hero"><div class="res-hero-top"><div>' +
        '<h1>' + esc(r.name) + '</h1>' +
        '<div class="res-stats">' +
          '<span class="rating-pill">' + icons.star + ' ' + r.rating.toFixed(1) + '</span>' +
          '<span class="stat-item"><strong>' + esc(r.ratingCount) + '</strong> ratings</span><span class="divider"></span>' +
          '<span class="stat-item"><strong>' + rupee(r.costForTwo) + '</strong> for two</span><span class="divider"></span>' +
          '<span class="stat-item">' + esc(r.cuisines.join(', ')) + '</span><span class="divider"></span>' +
          '<span class="stat-item">' + icons.clock + ' <strong>' + r.deliveryTime + ' min</strong></span>' +
        '</div>' +
        '<div class="res-stats" style="margin-top:10px;font-size:12.5px;color:var(--text-3)">' + icons.pin + ' ' + esc(r.address) + (r.pureVeg ? ' &nbsp;·&nbsp; <span style="color:var(--green);font-weight:700">✔ Pure Veg</span>' : '') + '</div>' +
      '</div>' + img(r.image, r.name, 'res-hero-img', r.name) + '</div>' +
      '<div class="coupon-strip">' + D.COUPONS.filter(c => r.coupons.includes(c.code)).map(c =>
        '<div class="coupon-card"><span class="coupon-icon">' + icons.tag + '</span><div><strong>' + esc(c.title) + '</strong><small>' + esc(c.desc) + '</small></div><span class="coupon-code">' + c.code + '</span></div>').join('') +
      '</div></div>' +

      '<div class="menu-toolbar"><div class="container"><div class="menu-toolbar-inner">' +
        '<div class="menu-search">' + icons.search + '<input id="menuSearchInput" type="search" placeholder="Search within menu..." value="' + esc(S.menuSearch) + '" aria-label="Search menu"></div>' +
        '<button class="toggle-pill ' + (S.vegOnly ? 'on' : '') + '" data-action="toggle-vegonly"><span class="switch"></span> Veg Only</button>' +
        '<button class="toggle-pill ' + (S.nonVegOnly ? 'on' : '') + '" data-action="toggle-nonvegonly"><span class="switch"></span> Non-Veg</button>' +
      '</div><div class="menu-cats-nav">' + r.menu.map((s, i) => '<button data-action="jump-section" data-index="' + i + '">' + esc(s.title) + '</button>').join('') + '</div></div></div>' +

      '<div class="menu-layout"><div class="menu-main">' + (sections.length ? sections.join('') : '<div class="empty-state"><h3>No dishes found</h3><p>Try clearing the menu search or turning off Veg Only.</p></div>') + '</div>' +
      '<aside class="menu-side"><div class="cart-mini"><div class="cart-mini-head">' + (inCart ? inCart + ' item' + (inCart > 1 ? 's' : '') + ' in your cart' : 'Your cart') + '</div>' +
        '<div class="cart-mini-body">' + (inCart ?
          '<div class="os-items">' + Object.entries(S.cart.items).map(([id, qty]) => {
            const d = D.DISHES[id]; if (!d) return '';
            return '<div class="cart-line"><span class="dot ' + (d.veg ? '' : 'nonveg') + '"></span><span class="cl-name">' + esc(d.name) + '</span><span class="cl-qty">× ' + qty + '</span><span class="cl-price">' + rupee(d.price * qty) + '</span></div>';
          }).join('') + '</div>' :
          '<div class="cart-mini-empty">' + icons.bag + '<strong>Your cart is empty</strong><span>Add some delicious items to get started</span></div>') +
        '</div>' +
        (inCart ? '<div class="cart-mini-foot"><strong>' + rupee(subTotal) + '</strong><button class="btn-checkout" data-nav="checkout">VIEW CART →</button></div>' : '') +
      '</div></aside></div></div>' +
      (inCart ? '<div class="mobile-cart-bar"><div class="mcb-info"><strong>' + inCart + ' item' + (inCart > 1 ? 's' : '') + ' · ' + rupee(subTotal) + '</strong><span>View your cart</span></div><button class="btn-checkout" data-nav="checkout">VIEW CART →</button></div>' : '');
  }

  /* ---------------- BILL & COUPONS ---------------- */
  function applyCoupon(code) {
    const c = D.COUPONS.find(x => x.code === code.toUpperCase());
    if (!c) { toast('Invalid coupon code', 'error'); return false; }
    const total = cartItemTotal();
    if (total < c.min) { toast('Add items worth ' + rupee(c.min) + ' to use ' + c.code, 'error'); return false; }
    S.coupon = c;
    save('zesty_coupon', c.code);
    render(false);
    toast('Coupon ' + c.code + ' applied!', 'success');
    return true;
  }
  function billDetails() {
    const itemTotal = cartItemTotal();
    let deliveryFee = itemTotal >= 399 ? 0 : 35;
    let deliveryFreeByValue = deliveryFee === 0;
    const platformFee = 6;
    const gst = Math.round(itemTotal * 0.05);
    let discount = 0, deliveryDiscount = 0;
    if (S.coupon && itemTotal >= S.coupon.min) {
      if (S.coupon.type === 'flat') discount = Math.min(S.coupon.value, itemTotal);
      if (S.coupon.type === 'delivery' && deliveryFee > 0) { deliveryDiscount = deliveryFee; deliveryFee = 0; }
    }
    const toPay = Math.max(0, itemTotal + deliveryFee + platformFee + gst - discount);
    return { itemTotal, deliveryFee, deliveryFreeByValue, deliveryDiscount, platformFee, gst, discount, toPay };
  }

  /* ---------------- CHECKOUT ---------------- */
  function renderCheckout() {
    const count = cartCount();
    if (!count) return '<div class="container empty-state" style="padding-top:80px"><div style="font-size:54px">🛒</div><h3>Your cart is empty</h3><p>Looks like you haven\'t added anything yet. Let\'s fix that!</p><button class="btn-orange" style="padding:12px 24px;border-radius:10px;font-weight:800" data-nav="home">Browse restaurants</button></div>';
    const r = getRestaurant(S.cart.restaurantId);
    const b = billDetails();
    const selected = S.addresses.find(a => a.id === S.selectedAddress) || S.addresses[0];
    return '<div class="container">' +
      '<div class="breadcrumb"><a href="#/" data-nav="home">Home</a><span class="sep">/</span><a href="#/restaurant/' + (r ? r.id : '') + '" data-nav="restaurant:' + (r ? r.id : '') + '">' + esc(r ? r.name : 'Restaurant') + '</a><span class="sep">/</span><span class="current">Checkout</span></div>' +
      '<h1 style="font-family:&quot;Plus Jakarta Sans&quot;,sans-serif;font-size:24px;font-weight:800;margin-bottom:18px">Checkout</h1>' +
      '<div class="checkout-layout"><div class="checkout-steps">' +

      /* Step 1 */
      '<section class="step-card done"><div class="step-head"><span class="step-num">✓</span><h3>Account</h3><span class="step-sub">' + esc(D.DEMO_USER.name) + ', ' + esc(D.DEMO_USER.phone) + '</span></div>' +
        '<div class="step-body"><div class="account-row"><div class="avatar">' + esc(D.DEMO_USER.name.split(' ').map(x => x[0]).join('')) + '</div><div><strong>' + esc(D.DEMO_USER.name) + '</strong><span>' + esc(D.DEMO_USER.email) + ' · ' + esc(D.DEMO_USER.phone) + '</span></div><button class="step-edit" data-action="demo-account">Manage</button></div></div></section>' +

      /* Step 2 */
      '<section class="step-card ' + (selected ? 'done' : '') + '"><div class="step-head"><span class="step-num">' + (selected ? '✓' : '2') + '</span><h3>Delivery Address</h3><button class="step-edit" data-action="toggle-address-form">' + (S.showAddressForm ? 'Cancel' : 'Add New Address') + '</button></div>' +
        '<div class="step-body"><div class="addr-list">' +
          (S.addresses.length ? S.addresses.map(a =>
            '<label class="addr-card ' + (S.selectedAddress === a.id ? 'selected' : '') + '">' +
              '<input type="radio" name="deliveryAddr" value="' + a.id + '"' + (S.selectedAddress === a.id ? ' checked' : '') + '>' +
              '<div class="addr-body"><span class="addr-tag">' + esc(a.tag) + '</span><strong>' + esc(a.line1) + '</strong>' +
              '<span>' + esc(a.landmark) + '</span><small>' + esc(a.locality) + ' · ' + esc(a.phone) + '</small></div>' +
              (S.addresses.length > 1 ? '<button type="button" class="addr-del" data-action="delete-address" data-id="' + a.id + '" title="Delete address">&times;</button>' : '') +
            '</label>').join('') : '<p style="color:var(--text-3)">No saved addresses. Please add one below.</p>') +
        '</div>' +
        (S.showAddressForm ? '<form class="addr-form" id="addressForm">' +
          '<div class="field full"><label>Flat / Door No / Building *</label><input name="line1" required placeholder="e.g. 42, Lakshmi Nagar, 2nd Street"></div>' +
          '<div class="field full"><label>Landmark</label><input name="landmark" placeholder="e.g. Near Sri Ranganathaswamy Temple Road"></div>' +
          '<div class="field full"><label>Locality / Area *</label><input name="locality" required value="' + esc(activeLocationArea()) + ', Trichy"></div>' +
          '<div class="field full"><label>Save address as</label><div class="tag-choices">' +
            ['Home', 'Work', 'Other'].map(t => '<button type="button" class="tag-choice ' + (S.newTag === t ? 'active' : '') + '" data-action="choose-tag" data-tag="' + t + '">' + t + '</button>').join('') +
          '</div></div>' +
          '<div class="form-actions"><button type="button" class="btn-cancel" data-action="toggle-address-form">Cancel</button><button type="submit" class="btn-orange" style="border:0;border-radius:9px">Save Address</button></div>' +
        '</form>' : '<button class="add-new-btn" data-action="toggle-address-form">＋ Add New Address</button>') +
        '</div></section>' +

      /* Step 3 */
      '<section class="step-card"><div class="step-head"><span class="step-num">3</span><h3>Payment Method</h3></div>' +
        '<div class="step-body"><div class="pay-options">' +
          '<div class="pay-opt ' + (S.payment === 'upi' ? 'selected' : '') + '"><label class="pay-opt-head"><input type="radio" name="payMethod" value="upi"' + (S.payment === 'upi' ? ' checked' : '') + '><span class="pay-icon">₹</span><strong>UPI · GPay / PhonePe / Paytm</strong><span class="pay-off">INSTANT</span></label>' +
            (S.payment === 'upi' ? '<div class="pay-opt-body"><div class="upi-apps">' + ['GPay', 'PhonePe', 'Paytm'].map(app =>
              '<button type="button" class="upi-app ' + (S.upiApp === app ? 'active' : '') + '" data-action="choose-upi" data-app="' + app + '">' + app + '</button>').join('') + '</div>' +
              '<input class="instructions-input" placeholder="Or enter UPI ID (e.g. ananya@okhdfcbank)" aria-label="UPI ID"></div>' : '') +
          '</div>' +
          '<div class="pay-opt ' + (S.payment === 'card' ? 'selected' : '') + '"><label class="pay-opt-head"><input type="radio" name="payMethod" value="card"' + (S.payment === 'card' ? ' checked' : '') + '><span class="pay-icon">▭</span><strong>Credit / Debit Card</strong><span class="pay-off">SECURE</span></label>' +
            (S.payment === 'card' ? '<div class="pay-opt-body"><div class="card-grid"><input class="instructions-input" placeholder="Card number" maxlength="19"><input class="instructions-input" placeholder="MM/YY" maxlength="5"><input class="instructions-input" placeholder="CVV" maxlength="4"></div><p class="pay-note">Demo checkout — no real card details are stored or charged.</p></div>' : '') +
          '</div>' +
          '<div class="pay-opt ' + (S.payment === 'cod' ? 'selected' : '') + '"><label class="pay-opt-head"><input type="radio" name="payMethod" value="cod"' + (S.payment === 'cod' ? ' checked' : '') + '><span class="pay-icon">₷</span><strong>Cash on Delivery</strong></label>' +
            (S.payment === 'cod' ? '<div class="pay-opt-body"><p class="pay-note" style="margin:0">Pay with cash or UPI at your doorstep when your order arrives.</p></div>' : '') +
          '</div>' +
        '</div>' +
        '<button class="proceed-btn" style="margin-top:18px" data-action="place-order"><span>PROCEED TO PAY</span><span>' + rupee(b.toPay) + ' →</span></button>' +
        '</div></section>' +
      '</div>' +

      /* Right: Order Summary */
      '<aside class="order-summary"><div class="os-head">' + img(r ? r.image : '', r ? r.name : 'Restaurant', '', r ? r.name : 'Restaurant') +
        '<div><strong>' + esc(r ? r.name : 'Restaurant') + '</strong><span>' + esc(r ? r.locality + ' · ' + r.deliveryTime + ' min' : '') + '</span></div></div>' +
        '<div class="os-body"><div class="os-section-title">Your items (' + count + ')</div><div class="os-items">' +
          Object.entries(S.cart.items).map(([id, qty]) => {
            const d = D.DISHES[id]; if (!d) return '';
            return '<div class="os-item"><span class="dot ' + (d.veg ? '' : 'nonveg') + '"></span><span class="oi-name">' + esc(d.name) + '</span>' +
              '<span class="mini-stepper"><button data-action="dec" data-id="' + id + '">−</button>' + qty + '<button data-action="inc" data-id="' + id + '">+</button></span>' +
              '<span class="oi-price">' + rupee(d.price * qty) + '</span></div>';
          }).join('') +
        '</div>' +
        '<div class="os-extras">' +
          '<input class="instructions-input" id="cookInstructions" placeholder="Add cooking instructions (optional)" value="' + esc(S.cookingInstructions) + '">' +
          '<label class="checkbox-row"><input type="checkbox" id="noContact"' + (S.noContact ? ' checked' : '') + '> No-contact delivery</label>' +
        '</div>' +
        (S.coupon ? '<div class="applied-coupon"><span>✓ ' + esc(S.coupon.code) + ' applied</span><button data-action="remove-coupon">REMOVE</button></div>' : '') +
        '<button class="coupon-link" data-action="open-coupons"><span>' + (S.coupon ? 'CHANGE COUPON' : 'APPLY COUPON') + '</span><span>' + icons.chevRight + '</span></button>' +
        '</div>' +
        '<div class="bill-details"><div class="os-section-title">Bill Details</div>' +
          '<div class="bill-row"><span>Item Total</span><span>' + rupee(b.itemTotal) + '</span></div>' +
          '<div class="bill-row"><span>Delivery Fee ' + (b.deliveryFee === 0 && !b.deliveryFreeByValue ? '<span class="free">FREE</span>' : '') + '</span><span>' +
            (b.deliveryFee === 0 && b.deliveryDiscount ? '<span class="strike">' + rupee(35) + '</span><span class="free">FREE</span>' : b.deliveryFee === 0 && b.deliveryFreeByValue ? '<span class="free">FREE</span>' : rupee(b.deliveryFee)) + '</span></div>' +
          '<div class="bill-row"><span>Platform Fee</span><span>' + rupee(b.platformFee) + '</span></div>' +
          '<div class="bill-row"><span>GST &amp; Restaurant Charges <small>(5%)</small></span><span>' + rupee(b.gst) + '</span></div>' +
          (b.discount > 0 ? '<div class="bill-row"><span>Coupon Discount (' + esc(S.coupon.code) + ')</span><span class="discount">− ' + rupee(b.discount) + '</span></div>' : '') +
          '<div class="bill-total"><span>TO PAY</span><span>' + rupee(b.toPay) + '</span></div>' +
        '</div>' +
      '</aside></div></div>' +
      '<div class="mobile-cart-bar"><div class="mcb-info"><strong>' + rupee(b.toPay) + '</strong><span>' + count + ' item' + (count > 1 ? 's' : '') + ' · ' + esc(r ? r.name : '') + '</span></div><button class="btn-checkout" data-action="place-order">PROCEED TO PAY →</button></div>';
  }

  /* ---------------- ORDER PLACEMENT & TRACKING ---------------- */
  function placeOrder() {
    if (!cartCount()) { toast('Your cart is empty', 'error'); return; }
    if (!S.addresses.length || !S.addresses.find(a => a.id === S.selectedAddress)) { toast('Please add a delivery address', 'error'); S.showAddressForm = true; render(false); return; }
    const r = getRestaurant(S.cart.restaurantId);
    const b = billDetails();
    const order = {
      id: 'ZST' + Math.floor(100000 + Math.random() * 900000),
      restaurantId: r.id, restaurantName: r.name, restaurantImage: r.image,
      items: JSON.parse(JSON.stringify(S.cart.items)),
      total: b.toPay, itemTotal: b.itemTotal, discount: b.discount,
      coupon: S.coupon ? S.coupon.code : null,
      address: JSON.parse(JSON.stringify(S.addresses.find(a => a.id === S.selectedAddress))),
      payment: S.payment, instructions: S.cookingInstructions, noContact: S.noContact,
      placedAt: Date.now(), statusIdx: 0, deliveredNotified: false
    };
    const overlay = document.createElement('div');
    overlay.className = 'processing-overlay';
    overlay.id = 'processingOverlay';
    overlay.innerHTML = '<div class="spinner"></div><h3>Processing payment…</h3><p>Confirming your order with ' + esc(r.name) + '</p>';
    document.body.appendChild(overlay);
    setTimeout(() => {
      overlay.remove();
      S.orders.unshift(order);
      save('zesty_orders', S.orders);
      S.cart = { restaurantId: null, items: {} };
      S.coupon = null; S.menuSearch = ''; S.cookingInstructions = ''; S.noContact = false;
      save('zesty_cart', S.cart); save('zesty_coupon', null);
      navigate('tracking/' + order.id);
      toast('Order placed successfully! 🎉', 'success');
    }, 1500);
  }
  function etaFor(order) {
    const remain = Math.max(0, 4 - (order.statusIdx || 0));
    return remain * 240 + 90; // demo countdown in seconds
  }
  function renderTracking() {
    const order = S.orders.find(o => o.id === S.trackingId) || S.orders[0];
    if (!order) return '<div class="container empty-state" style="padding-top:60px"><h3>No active orders</h3><button class="btn-orange" style="padding:11px 20px;border-radius:9px;font-weight:800" data-nav="home">Order something tasty</button></div>';
    const idx = order.statusIdx || 0;
    const done = idx >= 4;
    const eta = etaFor(order);
    const mins = Math.floor(eta / 60), secs = eta % 60;
    const etaClock = new Date(order.placedAt + (32 - idx * 6) * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    const initials = D.PARTNER.name.split(' ').map(x => x[0]).join('');
    return '<div class="container tracking-wrap">' +
      '<div class="breadcrumb"><a href="#/" data-nav="home">Home</a><span class="sep">/</span><a href="#/orders" data-nav="orders">My Orders</a><span class="sep">/</span><span class="current">Track Order</span></div>' +
      '<div class="track-top"><div><h1>' + (done ? 'Order Delivered! 🎉' : 'Track your order') + '</h1><div class="track-id">Order #' + esc(order.id) + ' · ' + esc(order.restaurantName) + '</div></div>' +
        '<div class="track-eta">' + (done ? '<strong>Delivered</strong><span>Enjoy your meal!</span>' : '<strong>' + mins + ' MINS</strong><span id="etaCountdown">' + String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0') + ' · Est. ' + etaClock + '</span>') + '</div></div>' +

      '<div class="track-card"><h3>✦ Live Order Status</h3>' +
        '<div class="status-banner"><span class="pulse"></span><div><strong>' + esc(STAGES[idx].title) + '</strong><span>' + esc(STAGES[idx].sub) + '</span></div></div>' +
        '<div class="timeline">' + STAGES.map((st, i) =>
          '<div class="tl-step ' + (i < idx ? 'done' : i === idx ? (done ? 'done' : 'current') : '') + '">' +
            '<div class="tl-dot">' + (i <= idx ? st.icon : i + 1) + '</div>' +
            '<div class="tl-text"><strong>' + esc(st.title) + '</strong><span>' + esc(st.sub) + '</span></div></div>').join('') +
        '</div>' +
        '<div class="track-actions">' +
          (!done ? '<button class="primary" data-action="advance-status">⏩ Skip to next stage</button>' : '') +
          '<button data-nav="orders">View My Orders</button><button data-nav="home">Back to Home</button>' +
        '</div></div>' +

      '<div class="track-card"><h3>🛵 Delivery Partner</h3><div class="partner-row">' +
        '<div class="avatar">' + img(D.PARTNER.avatar, D.PARTNER.name, '', D.PARTNER.name) + '</div>' +
        '<div class="partner-info"><strong>' + esc(D.PARTNER.name) + '</strong><span>★ ' + D.PARTNER.rating + ' · ' + D.PARTNER.deliveries + ' deliveries</span></div>' +
        '<button class="call-btn" data-action="call-partner">' + icons.phone + ' Call</button>' +
      '</div></div>' +

      '<div class="receipt-grid"><div class="track-card" style="margin:0"><h3>🧾 Order Summary</h3>' +
        '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">' + img(order.restaurantImage, order.restaurantName, '', order.restaurantName) +
        '<div><strong>' + esc(order.restaurantName) + '</strong><div style="font-size:12px;color:var(--text-3)">' + Object.values(order.items).reduce((a, b) => a + b, 0) + ' items · ' + esc(order.payment.toUpperCase()) + '</div></div></div>' +
        Object.entries(order.items).map(([id, q]) => D.DISHES[id] ? '<div class="bill-row"><span>' + q + ' × ' + esc(D.DISHES[id].name) + '</span><span>' + rupee(D.DISHES[id].price * q) + '</span></div>' : '').join('') +
        (order.discount ? '<div class="bill-row"><span>Discount' + (order.coupon ? ' (' + order.coupon + ')' : '') + '</span><span class="discount">− ' + rupee(order.discount) + '</span></div>' : '') +
        '<div class="bill-total"><span>PAID</span><span>' + rupee(order.total) + '</span></div></div>' +

      '<div class="track-card" style="margin:0"><h3>📍 Delivery Address</h3>' +
        '<div class="receipt-box"><span class="addr-tag">' + esc(order.address.tag) + '</span>' +
        '<p><strong>' + esc(order.address.line1) + '</strong><br>' + esc(order.address.landmark) + '<br>' + esc(order.address.locality) + '<br>📞 ' + esc(order.address.phone) + '</p>' +
        (order.noContact ? '<p style="color:var(--green);font-weight:700;font-size:12px">✓ No-contact delivery requested</p>' : '') +
        (order.instructions ? '<p style="font-size:12px">Note: ' + esc(order.instructions) + '</p>' : '') +
        '</div></div></div></div>';
  }
  function startTrackingTimer() {
    if (trackTimer) clearInterval(trackTimer);
    trackTimer = setInterval(() => {
      const order = S.orders.find(o => o.id === S.trackingId);
      if (!order || order.statusIdx >= 4) { clearInterval(trackTimer); trackTimer = null; return; }
      const cd = $('#etaCountdown');
      if (cd) {
        const total = etaFor(order);
        cd.textContent = String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0') + ' · Est. ' +
          new Date(order.placedAt + (32 - order.statusIdx * 6) * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      }
      if (!order.lastTick) order.lastTick = Date.now();
      if (Date.now() - order.lastTick > 9000) {
        order.lastTick = Date.now();
        advanceOrderStatus(order);
      }
    }, 1000);
  }
  function advanceOrderStatus(order) {
    if (!order || order.statusIdx >= 4) return;
    order.statusIdx++;
    order.lastTick = Date.now();
    save('zesty_orders', S.orders);
    if (order.statusIdx === 4 && !order.deliveredNotified) {
      order.deliveredNotified = true;
      save('zesty_orders', S.orders);
      toast('Your order has been delivered! Enjoy 😋', 'success');
    } else if (S.view === 'tracking') {
      toast(STAGES[order.statusIdx].title);
    }
    if (S.view === 'tracking') render(false);
    else if (S.view === 'orders') render(false);
  }

  /* ---------------- MY ORDERS ---------------- */
  function renderOrders() {
    if (!S.orders.length) return '<div class="container empty-state" style="padding-top:70px"><div style="font-size:52px">🧾</div><h3>No orders yet</h3><p>Once you place an order, you can track it and reorder your favourites right here.</p><button class="btn-orange" style="padding:12px 24px;border-radius:10px;font-weight:800" data-nav="home">Start ordering</button></div>';
    return '<div class="container"><div class="breadcrumb"><a href="#/" data-nav="home">Home</a><span class="sep">/</span><span class="current">My Orders</span></div>' +
      '<h1 style="font-family:&quot;Plus Jakarta Sans&quot;,sans-serif;font-size:24px;font-weight:800;margin-bottom:4px">My Orders</h1><p style="color:var(--text-3);font-size:13px;margin-bottom:20px">' + S.orders.length + ' order' + (S.orders.length > 1 ? 's' : '') + ' placed on Zesty</p>' +
      '<div class="orders-list">' + S.orders.map(o => {
        const done = o.statusIdx >= 4;
        const items = Object.entries(o.items).map(([id, q]) => D.DISHES[id] ? q + ' × ' + D.DISHES[id].name : '').filter(Boolean).join(', ');
        return '<article class="order-card"><div class="order-card-head">' + img(o.restaurantImage, o.restaurantName, '', o.restaurantName) +
          '<div class="och-main"><strong>' + esc(o.restaurantName) + '</strong><span>#' + esc(o.id) + ' · ' + new Date(o.placedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + '</span></div>' +
          '<span class="order-status ' + (done ? 'delivered' : 'live') + '">' + (done ? 'Delivered' : esc(STAGES[o.statusIdx].title)) + '</span></div>' +
          '<div class="order-card-body"><div class="order-items-text">' + esc(items) + '<br><span style="color:var(--text-3);font-size:12px">Delivered to ' + esc(o.address.tag) + ' · ' + esc(o.address.locality) + '</span></div>' +
          '<div class="order-card-right"><span class="order-total">' + rupee(o.total) + '</span>' +
          (!done ? '<button class="reorder-btn" style="border-color:var(--green);color:var(--green)" data-action="track-order" data-id="' + o.id + '">TRACK</button>' : '') +
          '<button class="reorder-btn" data-action="reorder" data-id="' + o.id + '">REORDER</button></div></div></article>';
      }).join('') + '</div></div>';
  }

  /* ---------------- CART ACTIONS ---------------- */
  function addItem(dishId, restaurantId) {
    const d = D.DISHES[dishId];
    if (!d) return;
    if (S.cart.restaurantId && S.cart.restaurantId !== restaurantId && cartCount() > 0) {
      const cur = getRestaurant(S.cart.restaurantId);
      const next = getRestaurant(restaurantId);
      pendingAdd = { dishId, restaurantId };
      openModal('Items already in cart',
        '<div class="conflict-icon">' + icons.bag + '</div>' +
        '<p>Your cart contains items from <strong>' + esc(cur ? cur.name : 'another restaurant') + '</strong>. Would you like to reset your cart before adding items from <strong>' + esc(next ? next.name : 'this restaurant') + '</strong>?</p>',
        '<button class="btn-cancel" data-action="close-modal">NO</button>' +
        '<button class="btn-orange" style="border:0;border-radius:10px" data-action="replace-cart">YES, REPLACE CART</button>');
      return;
    }
    S.cart.restaurantId = restaurantId;
    S.cart.items[dishId] = (S.cart.items[dishId] || 0) + 1;
    save('zesty_cart', S.cart);
    render(false);
    toast(d.name + ' added to cart', 'success');
  }
  function changeQty(dishId, delta) {
    const cur = S.cart.items[dishId] || 0;
    const next = cur + delta;
    if (next <= 0) delete S.cart.items[dishId]; else S.cart.items[dishId] = next;
    if (!Object.keys(S.cart.items).length) { S.cart.restaurantId = null; S.coupon = null; save('zesty_coupon', null); }
    save('zesty_cart', S.cart);
    render(false);
  }

  /* ---------------- DROPDOWNS / PANELS ---------------- */
  function renderLocationPanel() {
    const q = ($('#locSearchInput') && $('#locSearchInput').value || '').toLowerCase();
    const locs = D.LOCATIONS.filter(l => l.name.toLowerCase().includes(q));
    $('#locationPanel').innerHTML =
      '<div class="panel-title">Select your location</div>' +
      '<button class="loc-detect" data-action="detect-location">' + icons.pin + ' Detect my location</button>' +
      '<input class="loc-search" id="locSearchInput" placeholder="Search area in Trichy" value="' + esc(q ? $('#locSearchInput').value : '') + '">' +
      '<div class="loc-list">' + (locs.length ? locs.map(l =>
        '<button class="loc-item ' + (S.location === l.name ? 'active' : '') + '" data-action="select-location" data-loc="' + esc(l.name) + '">' +
        icons.pin + '<span><strong>' + esc(l.name) + '</strong><small>' + esc(l.sub) + '</small></span></button>').join('') : '<div class="loc-empty">No matching areas found</div>') + '</div>';
  }
  function renderProfilePanel() {
    $('#profilePanel').innerHTML =
      '<div class="profile-top"><strong>' + esc(D.DEMO_USER.name) + '</strong><span>' + esc(D.DEMO_USER.phone) + '</span></div>' +
      '<button class="profile-item" data-action="go-orders">🧾 My Orders</button>' +
      '<button class="profile-item" data-action="go-checkout">📍 Saved Addresses (' + S.addresses.length + ')</button>' +
      '<button class="profile-item" data-action="open-coupons">🎟️ Coupons &amp; Offers</button>' +
      '<button class="profile-item" data-action="demo-account">👤 Demo Profile</button>';
  }
  function togglePop(el) {
    const wasHidden = el.hidden;
    closePopups();
    el.hidden = !wasHidden;
  }
  function closePopups() {
    ['#locationPanel', '#profilePanel', '#searchSuggest'].forEach(s => { const e = $(s); if (e) e.hidden = true; });
    $$('.dropdown-panel').forEach(e => e.hidden = true);
    $('#locationBtn').setAttribute('aria-expanded', 'false');
    $('#profileBtn').setAttribute('aria-expanded', 'false');
  }
  function renderSuggestions(q) {
    const box = $('#searchSuggest');
    if (!q.trim()) { box.hidden = true; return; }
    const t = q.toLowerCase();
    const rs = D.RESTAURANTS.filter(r => r.name.toLowerCase().includes(t) || r.cuisines.join(' ').toLowerCase().includes(t)).slice(0, 4);
    const ds = Object.entries(D.DISHES).filter(([, d]) => d.name.toLowerCase().includes(t)).slice(0, 4);
    if (!rs.length && !ds.length) { box.hidden = true; return; }
    box.innerHTML =
      (rs.length ? '<div class="suggest-head">Restaurants</div>' + rs.map(r =>
        '<button class="suggest-item" data-action="go-restaurant" data-id="' + r.id + '">' + img(r.image, r.name) + '<span><span class="s-name">' + esc(r.name) + '</span><br><span class="s-sub">' + esc(r.cuisines.join(', ')) + ' · ' + r.deliveryTime + ' min</span></span><span class="s-type">RESTAURANT</span></button>').join('') : '') +
      (ds.length ? '<div class="suggest-head">Dishes</div>' + ds.map(([id, d]) => {
        const owner = D.RESTAURANTS.find(r => r.menu.some(s => s.items.includes(id)));
        return '<button class="suggest-item" data-action="go-restaurant" data-id="' + (owner ? owner.id : '') + '">' + img(d.img, d.name) + '<span><span class="s-name">' + esc(d.name) + '</span><br><span class="s-sub">' + rupee(d.price) + (owner ? ' · ' + esc(owner.name) : '') + '</span></span><span class="s-type">DISH</span></button>';
      }).join('') : '');
    box.hidden = false;
  }

  /* ---------------- MODAL CONTENT ---------------- */
  function openCouponModal() {
    const b = billDetails();
    openModal('Apply Coupon',
      '<div class="coupon-input-row"><input id="couponCodeInput" placeholder="Enter coupon code" aria-label="Coupon code"><button data-action="apply-coupon-code">APPLY</button></div>' +
      '<div class="coupon-list">' + D.COUPONS.map(c =>
        '<div class="coupon-option"><span class="c-tag">' + esc(c.tag) + '</span><div><strong>' + esc(c.title) + '</strong><small>' + esc(c.code) + ' · ' + esc(c.desc) + (b.itemTotal < c.min ? ' · Min order ' + rupee(c.min) : '') + '</small></div>' +
        '<button data-action="choose-coupon" data-code="' + c.code + '">' + (S.coupon && S.coupon.code === c.code ? 'APPLIED' : 'APPLY') + '</button></div>').join('') +
      '</div>' +
      (S.coupon ? '<button class="btn-cancel" style="width:100%;margin-top:14px;padding:10px;border-radius:9px;font-weight:800;font-size:12px" data-action="remove-coupon">REMOVE APPLIED COUPON</button>' : ''),
      null, true);
  }
  function openOffersModal() {
    openModal('Offers for you',
      '<p>Use these codes at checkout for instant savings on your favourite Trichy restaurants.</p>' +
      D.COUPONS.map(c => '<div class="offer-modal-card"><div><strong>' + esc(c.title) + '</strong><div style="font-size:12px;color:var(--text-3)">' + esc(c.desc) + '</div></div><span class="o-code">' + c.code + '</span></div>').join('') +
      '<p style="margin-top:16px;margin-bottom:8px"><strong>Restaurant highlights</strong></p>' +
      D.RESTAURANTS.slice(0, 5).map(r => '<div class="bill-row" style="border-bottom:1px solid var(--line);padding:9px 0"><span>' + esc(r.name) + '</span><span style="color:var(--orange);font-weight:800">' + esc(r.offer) + '</span></div>').join(''),
      '<button class="btn-orange" style="border:0;border-radius:10px" data-action="close-modal">GOT IT</button>', true);
  }
  function openHelpModal() {
    openModal('Help & Support',
      [['How do I place an order?', 'Browse restaurants or categories, add dishes to your cart, then choose a delivery address and payment method at checkout.'],
       ['Can I apply more than one coupon?', 'Only one coupon code can be applied per order. Enter it in the Order Summary at checkout.'],
       ['How do I track my order?', 'After placing an order you are taken to the live tracking screen with real-time status updates. You can also revisit it from My Orders.'],
       ['What if my order is late?', 'Use the Call button on your delivery partner card, or reach us at hello@zesty.app — our 24/7 team is happy to help.']]
      .map(([q, a]) => '<div class="faq-item"><strong>' + q + '</strong><p>' + a + '</p></div>').join('') +
      '<p style="margin:16px 0 0"><strong>Need more help?</strong> Chat with us 24/7 at <span style="color:var(--orange);font-weight:700">hello@zesty.app</span></p>',
      '<button class="btn-orange" style="border:0;border-radius:10px" data-action="close-modal">CLOSE</button>', true);
  }

  /* ---------------- EVENT DELEGATION ---------------- */
  document.addEventListener('click', function (e) {
    /* Nav / bottom nav links */
    const nav = e.target.closest('[data-nav]');
    if (nav && !e.target.closest('[data-action]')) {
      e.preventDefault();
      closePopups();
      const v = nav.dataset.nav;
      if (v === 'home') navigate('/');
      else if (v.startsWith('restaurant:')) navigate('restaurant/' + v.split(':')[1]);
      else navigate(v);
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el) {
      if (!e.target.closest('#locationWrap') && !e.target.closest('#profileWrap') && !e.target.closest('.dropdown-wrap') && !e.target.closest('.sort-wrap') && !e.target.closest('#navSearch')) closePopups();
      return;
    }
    const a = el.dataset.action;
    switch (a) {
      case 'close-modal': closeModal(); break;
      case 'go-home': navigate('/'); break;
      case 'open-offers': openOffersModal(); break;
      case 'open-help': openHelpModal(); break;
      case 'go-orders': closePopups(); navigate('orders'); break;
      case 'go-checkout': closePopups(); navigate('checkout'); break;
      case 'track-order': navigate('tracking/' + el.dataset.id); break;
      case 'go-restaurant': closePopups(); navigate('restaurant/' + el.dataset.id); break;
      case 'detect-location': S.location = 'Trichy, Tamil Nadu'; save('zesty_location', S.location); closePopups(); render(false); toast('Location set to ' + S.location, 'success'); break;
      case 'select-location': S.location = el.dataset.loc; save('zesty_location', S.location); closePopups(); render(false); toast('Delivering to ' + S.location, 'success'); break;
      case 'select-category':
        S.category = S.category === el.dataset.cat ? null : el.dataset.cat;
        S.search = ''; $('#globalSearch').value = ''; $('#mobileSearch').value = '';
        render(false);
        $('#restaurantsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'clear-category': S.category = null; render(false); break;
      case 'clear-search': S.search = ''; $('#globalSearch').value = ''; $('#mobileSearch').value = ''; $('#searchClear').hidden = true; render(false); break;
      case 'scroll-strip': {
        const strip = $('#' + el.dataset.target);
        if (strip) strip.scrollBy({ left: Number(el.dataset.dir) * (strip.clientWidth * 0.75), behavior: 'smooth' });
        break;
      }
      case 'toggle-dropdown': {
        const dd = $('#' + el.dataset.target);
        const was = dd.hidden;
        $$('.dropdown-panel').forEach(x => x.hidden = true);
        dd.hidden = !was;
        break;
      }
      case 'close-dropdowns': $$('.dropdown-panel').forEach(x => x.hidden = true); break;
      case 'quick-filter': S.filters[el.dataset.filter] = !S.filters[el.dataset.filter]; render(false); break;
      case 'clear-filters':
        Object.keys(S.filters).forEach(k => S.filters[k] = false);
        S.category = null; S.search = ''; S.sort = 'relevance';
        $('#globalSearch').value = ''; $('#mobileSearch').value = ''; $('#searchClear').hidden = true;
        render(false); break;
      case 'toggle-accordion': {
        const r = getRestaurant(S.restaurantId);
        const i = Number(el.dataset.index);
        const key = r.id + '-' + i;
        const currentlyOpen = el.parentElement.classList.contains('open');
        S.openSections[key] = !currentlyOpen;
        render(false); break;
      }
      case 'jump-section': {
        const r = getRestaurant(S.restaurantId);
        const i = Number(el.dataset.index);
        S.openSections[r.id + '-' + i] = true;
        render(false);
        const accs = $$('.accordion');
        if (accs[i]) accs[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }
      case 'toggle-vegonly': S.vegOnly = !S.vegOnly; S.nonVegOnly = false; render(false); break;
      case 'toggle-nonvegonly': S.nonVegOnly = !S.nonVegOnly; S.vegOnly = false; render(false); break;
      case 'add': addItem(el.dataset.id, S.restaurantId); break;
      case 'inc': addItem(el.dataset.id, S.cart.restaurantId || S.restaurantId); break;
      case 'dec': changeQty(el.dataset.id, -1); break;
      case 'replace-cart':
        S.cart = { restaurantId: null, items: {} }; save('zesty_cart', S.cart);
        S.coupon = null; save('zesty_coupon', null);
        closeModal();
        if (pendingAdd) { const p = pendingAdd; pendingAdd = null; addItem(p.dishId, p.restaurantId); }
        break;
      case 'toggle-address-form': S.showAddressForm = !S.showAddressForm; render(false); break;
      case 'choose-tag': S.newTag = el.dataset.tag; render(false); break;
      case 'delete-address':
        e.preventDefault(); e.stopPropagation();
        S.addresses = S.addresses.filter(x => x.id !== el.dataset.id);
        if (!S.addresses.find(x => x.id === S.selectedAddress)) S.selectedAddress = S.addresses[0] ? S.addresses[0].id : null;
        save('zesty_addresses', S.addresses); save('zesty_selected_address', S.selectedAddress);
        render(false); toast('Address removed'); break;
      case 'choose-upi': S.upiApp = el.dataset.app; render(false); break;
      case 'place-order': placeOrder(); break;
      case 'open-coupons': closePopups(); openCouponModal(); break;
      case 'apply-coupon-code': {
        const inp = $('#couponCodeInput');
        if (inp && applyCoupon(inp.value)) closeModal();
        break;
      }
      case 'choose-coupon': if (applyCoupon(el.dataset.code)) closeModal(); break;
      case 'remove-coupon': S.coupon = null; save('zesty_coupon', null); closeModal(); render(false); toast('Coupon removed'); break;
      case 'advance-status': {
        const o = S.orders.find(x => x.id === S.trackingId);
        advanceOrderStatus(o); break;
      }
      case 'call-partner': toast('Calling ' + D.PARTNER.name + '… 📞'); break;
      case 'reorder': {
        const o = S.orders.find(x => x.id === el.dataset.id);
        if (!o) break;
        S.cart = { restaurantId: o.restaurantId, items: JSON.parse(JSON.stringify(o.items)) };
        S.coupon = null; save('zesty_cart', S.cart); save('zesty_coupon', null);
        toast('Items from your previous order added to cart', 'success');
        navigate('checkout'); break;
      }
      case 'demo-account': closePopups(); openModal('Demo Profile',
        '<p>You are signed in as the demo user. All orders, addresses and cart items are saved locally in your browser.</p>' +
        '<div class="account-row"><div class="avatar">AS</div><div><strong>' + esc(D.DEMO_USER.name) + '</strong><span>' + esc(D.DEMO_USER.email) + '</span></div></div>',
        '<button class="btn-orange" style="border:0;border-radius:10px" data-action="close-modal">CONTINUE</button>'); break;
    }
  });

  /* Inputs & changes */
  document.addEventListener('input', function (e) {
    if (e.target.id === 'globalSearch' || e.target.id === 'mobileSearch') {
      S.search = e.target.value;
      if (e.target.id === 'globalSearch') {
        $('#mobileSearch').value = S.search;
        $('#searchClear').hidden = !S.search;
        renderSuggestions(S.search);
      } else $('#globalSearch').value = S.search;
      render(false);
    }
    if (e.target.id === 'menuSearchInput') {
      S.menuSearch = e.target.value;
      const pos = e.target.selectionStart;
      render(false);
      const inp = $('#menuSearchInput');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }
    if (e.target.id === 'cookInstructions') S.cookingInstructions = e.target.value;
    if (e.target.id === 'locSearchInput') { const p = e.target.selectionStart; renderLocationPanel(); const inp = $('#locSearchInput'); if (inp) { inp.focus(); inp.setSelectionRange(p, p); } }
  });
  document.addEventListener('change', function (e) {
    if (e.target.dataset.filter) { S.filters[e.target.dataset.filter] = e.target.checked; render(false); }
    if (e.target.dataset.sort) { S.sort = e.target.dataset.sort; render(false); }
    if (e.target.name === 'deliveryAddr') { S.selectedAddress = e.target.value; save('zesty_selected_address', S.selectedAddress); render(false); }
    if (e.target.name === 'payMethod') { S.payment = e.target.value; render(false); }
    if (e.target.id === 'noContact') { S.noContact = e.target.checked; }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'addressForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const addr = {
        id: 'addr-' + Date.now(), tag: S.newTag,
        line1: String(fd.get('line1') || '').trim(),
        landmark: String(fd.get('landmark') || '').trim(),
        locality: String(fd.get('locality') || '').trim(),
        phone: D.DEMO_USER.phone
      };
      if (!addr.line1 || !addr.locality) { toast('Please fill required address fields', 'error'); return; }
      S.addresses.push(addr);
      S.selectedAddress = addr.id;
      S.showAddressForm = false;
      save('zesty_addresses', S.addresses); save('zesty_selected_address', S.selectedAddress);
      render(false); toast('Address saved', 'success');
    }
  });

  /* Nav bindings */
  $('#locationBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    const wasHidden = $('#locationPanel').hidden;
    closePopups();
    if (wasHidden) { renderLocationPanel(); $('#locationPanel').hidden = false; this.setAttribute('aria-expanded', 'true'); setTimeout(() => { const s = $('#locSearchInput'); if (s) s.focus(); }, 0); }
  });
  $('#profileBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    const wasHidden = $('#profilePanel').hidden;
    closePopups();
    if (wasHidden) { renderProfilePanel(); $('#profilePanel').hidden = false; this.setAttribute('aria-expanded', 'true'); }
  });
  $('#offersBtn').addEventListener('click', openOffersModal);
  $('#helpBtn').addEventListener('click', openHelpModal);
  $('#cartBtn').addEventListener('click', () => { closePopups(); navigate('checkout'); });
  $('#searchClear').addEventListener('click', () => {
    S.search = ''; $('#globalSearch').value = ''; $('#mobileSearch').value = '';
    $('#searchClear').hidden = true; $('#searchSuggest').hidden = true; render(false);
  });
  $('#modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closePopups(); }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'couponCodeInput') {
      if (applyCoupon(document.activeElement.value)) closeModal();
    }
  });
  $$('.bnav-item').forEach(b => b.addEventListener('click', () => {
    closePopups();
    const v = b.dataset.nav;
    if (v === 'search') { const s = $('#mobileSearch'); if (s) { s.focus(); s.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
    else navigate(v === 'profile' ? 'orders' : v);
  }));
  window.addEventListener('hashchange', () => render(true));

  /* Init */
  S.coupon = D.COUPONS.find(c => c.code === load('zesty_coupon', null)) || null;
  render(true);
})();
