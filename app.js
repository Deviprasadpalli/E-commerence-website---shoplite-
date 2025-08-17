/* ShopLite — app.js */
(() => {
  const INR = (n) => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0}).format(n);

  const products = [
    {id:'p1', name:'Wireless Headphones', price:2499, category:'Electronics', rating:4.6, popular:true, img:placeholder('#2a6bff')},
    {id:'p2', name:'Bluetooth Speaker', price:1899, category:'Electronics', rating:4.3, popular:true, img:placeholder('#8a5cff')},
    {id:'p3', name:'Fitness Band', price:1599, category:'Wearables', rating:4.1, popular:false, img:placeholder('#21c38a')},
    {id:'p4', name:'Smartwatch Lite', price:3299, category:'Wearables', rating:4.4, popular:true, img:placeholder('#ff6b6b')},
    {id:'p5', name:'Cotton T‑Shirt', price:499, category:'Fashion', rating:4.0, popular:false, img:placeholder('#ffb020')},
    {id:'p6', name:'Slim Jeans', price:1299, category:'Fashion', rating:4.2, popular:false, img:placeholder('#c27cff')},
    {id:'p7', name:'Office Chair', price:5499, category:'Home', rating:4.5, popular:true, img:placeholder('#4dd0e1')},
    {id:'p8', name:'Desk Lamp', price:899, category:'Home', rating:4.1, popular:false, img:placeholder('#a3e635')},
    {id:'p9', name:'Gaming Mouse', price:1499, category:'Electronics', rating:4.4, popular:true, img:placeholder('#06b6d4')},
    {id:'p10', name:'Backpack', price:999, category:'Accessories', rating:4.2, popular:false, img:placeholder('#fb7185')},
    {id:'p11', name:'Sneakers', price:2399, category:'Footwear', rating:4.3, popular:true, img:placeholder('#f59e0b')},
    {id:'p12', name:'Water Bottle (1L)', price:399, category:'Accessories', rating:4.0, popular:false, img:placeholder('#34d399')}
  ];

  // Simple SVG placeholder generator
  function placeholder(fill='#4f8cff'){
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>
      <defs>
        <linearGradient id='g' x1='0' x2='1'>
          <stop offset='0' stop-color='${fill}' stop-opacity='.9'/>
          <stop offset='1' stop-color='#111827' stop-opacity='.9'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)'/>
      <g fill='white' fill-opacity='.9'>
        <circle cx='120' cy='120' r='60'/>
        <rect x='320' y='280' width='220' height='120' rx='18'/>
      </g>
      <text x='24' y='456' font-family='Inter,Arial' font-size='28' fill='white' fill-opacity='.75'>ShopLite</text>
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  // DOM references
  const grid = document.getElementById('productGrid');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortSelect = document.getElementById('sortSelect');
  const priceCap = document.getElementById('priceCap');
  const searchInput = document.getElementById('searchInput');
  const searchForm = document.getElementById('searchForm');
  const cartButton = document.getElementById('cartButton');
  const cartCount = document.getElementById('cartCount');
  const drawer = document.getElementById('cartDrawer');
  const cartItemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const taxEl = document.getElementById('tax');
  const totalEl = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const checkoutDialog = document.getElementById('checkoutDialog');
  const toast = document.getElementById('toast');

  // Init categories
  Array.from(new Set(products.map(p=>p.category))).forEach(cat=>{
    const o = document.createElement('option'); o.value=cat; o.textContent=cat; categoryFilter.appendChild(o);
  });

  // State
  let visible = [...products];
  let cart = loadCart();

  function loadCart(){
    try{ return JSON.parse(localStorage.getItem('shoplite-cart')||'{}') }catch{ return {} }
  }
  function saveCart(){
    localStorage.setItem('shoplite-cart', JSON.stringify(cart));
  }
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(()=> toast.classList.remove('show'), 1400);
  }

  function renderProducts(){
    grid.innerHTML = '';
    if(visible.length === 0){
      const empty = document.createElement('p');
      empty.textContent = 'No products match your filters.';
      empty.style.color = '#9aa4b2';
      grid.appendChild(empty);
      return;
    }
    visible.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-media" style="position:relative">
          ${p.popular ? '<span class="badge">Popular</span>' : ''}
          <img src="${p.img}" alt="${p.name} image"/>
        </div>
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-meta">
            <span class="price">${INR(p.price)}</span>
            <span class="rating" aria-label="Rating ${p.rating} out of 5">★ ${p.rating}</span>
          </div>
          <div class="actions">
            <button class="primary-btn" data-add="${p.id}">Add to Cart</button>
            <button class="ghost-btn" data-view="${p.id}">Details</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function applyFilters(){
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const cap = Number(priceCap.value || Infinity);
    const sort = sortSelect.value;

    visible = products.filter(p => {
      const matchesQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      const matchesCat = cat === 'all' || p.category === cat;
      const matchesCap = p.price <= cap;
      return matchesQ && matchesCat && matchesCap;
    });

    const sorters = {
      'popular': (a,b)=> Number(b.popular) - Number(a.popular) || b.rating - a.rating,
      'price-asc': (a,b)=> a.price - b.price,
      'price-desc': (a,b)=> b.price - a.price,
      'name-asc': (a,b)=> a.name.localeCompare(b.name),
      'name-desc': (a,b)=> b.name.localeCompare(a.name),
    };
    visible.sort(sorters[sort] || sorters['popular']);
    renderProducts();
  }

  function addToCart(id){
    const p = products.find(x=>x.id===id);
    if(!p) return;
    cart[id] = cart[id] || { ...p, qty:0 };
    cart[id].qty += 1;
    saveCart();
    updateCartUI();
    showToast(`${p.name} added to cart`);
  }

  function removeFromCart(id){
    if(!cart[id]) return;
    delete cart[id];
    saveCart();
    updateCartUI();
  }

  function changeQty(id, delta){
    const item = cart[id];
    if(!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart();
    updateCartUI();
  }

  function updateCartUI(){
    // Count
    const count = Object.values(cart).reduce((a,c)=> a + c.qty, 0);
    cartCount.textContent = String(count);

    // Items
    cartItemsEl.innerHTML = '';
    for(const id in cart){
      const item = cart[id];
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <img src="${item.img}" alt="${item.name} thumbnail"/>
        <div>
          <div class="title">${item.name}</div>
          <div class="price">${INR(item.price)}</div>
          <div class="qty">
            <button data-qty="-1" data-id="${id}" aria-label="Decrease quantity">−</button>
            <span aria-live="polite">${item.qty}</span>
            <button data-qty="1" data-id="${id}" aria-label="Increase quantity">＋</button>
            <button class="icon-btn" data-remove="${id}" aria-label="Remove item">🗑</button>
          </div>
        </div>
        <strong>${INR(item.price * item.qty)}</strong>
      `;
      cartItemsEl.appendChild(row);
    }

    // Totals
    const subtotal = Object.values(cart).reduce((a,c)=> a + c.price * c.qty, 0);
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;
    subtotalEl.textContent = INR(subtotal);
    taxEl.textContent = INR(tax);
    totalEl.textContent = INR(total);
  }

  function toggleDrawer(show){
    const isOpen = show ?? drawer.getAttribute('aria-hidden') === 'true';
    drawer.setAttribute('aria-hidden', String(!isOpen));
    cartButton.setAttribute('aria-expanded', String(isOpen));
    if(isOpen){
      setTimeout(()=> drawer.querySelector('.drawer-panel').focus(), 10);
    }
  }

  // Event delegation
  document.addEventListener('click', (e)=>{
    const t = e.target;

    // Add to cart
    const addId = t.closest('[data-add]')?.getAttribute('data-add');
    if(addId){ addToCart(addId); return; }

    // View details (simple alert demo)
    const viewId = t.closest('[data-view]')?.getAttribute('data-view');
    if(viewId){
      const p = products.find(x=>x.id===viewId);
      alert(`${p.name}\nCategory: ${p.category}\nPrice: ${INR(p.price)}\nRating: ${p.rating}`);
      return;
    }

    // Drawer controls
    if(t.matches('#cartButton')){ toggleDrawer(true); return; }
    if(t.matches('[data-action="close"]')){ toggleDrawer(false); return; }
    if(t.closest('.drawer-backdrop')){ toggleDrawer(false); return; }

    // Qty controls
    const qtyBtn = t.closest('[data-qty]');
    if(qtyBtn){
      const id = qtyBtn.getAttribute('data-id');
      const delta = Number(qtyBtn.getAttribute('data-qty'));
      changeQty(id, delta);
      return;
    }

    // Remove
    const removeId = t.closest('[data-remove]')?.getAttribute('data-remove');
    if(removeId){ removeFromCart(removeId); return; }
  });

  // Filters
  [categoryFilter, sortSelect, priceCap].forEach(el => el.addEventListener('input', applyFilters));
  searchForm.addEventListener('submit', (e)=>{ e.preventDefault(); applyFilters(); });

  // Checkout
  checkoutBtn.addEventListener('click', () => {
    if(Object.keys(cart).length === 0){ showToast('Your cart is empty'); return; }
    // Demo checkout
    cart = {};
    saveCart();
    updateCartUI();
    checkoutDialog.showModal();
  });

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Init render
  applyFilters();
  updateCartUI();

})();