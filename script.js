// script.js
const WHATSAPP_NUMBER = "+923251238133"; // kept from your request
const WHATSAPP_URL_BASE = "https://wa.me/"; // use wa.me/number?text=...

// init
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('wa-number').href = `https://wa.me/${WHATSAPP_NUMBER.replace(/\+/,'')}`;
document.getElementById('wa-number').textContent = WHATSAPP_NUMBER;

// demo CTA (opens generic message)
document.getElementById('whatsapp-cta').addEventListener('click', (e) => {
  e.preventDefault();
  const msg = encodeURIComponent("Hi AF Collection — I want to know more about your products. Please assist.");
  window.open(`${WHATSAPP_URL_BASE}${WHATSAPP_NUMBER.replace(/\+/,'')}?text=${msg}`, "_blank");
});

// fetch products json and render
async function loadProducts(){
  try{
    const res = await fetch('data/products.json', {cache: "no-store"});
    if(!res.ok) throw new Error("Products file not found. Make sure data/products.json exists.");
    const data = await res.json();
    renderProducts(data.products || []);
  }catch(err){
    console.error(err);
    document.getElementById('products-grid').innerHTML = `<div style="color:var(--muted)">Couldn't load products.json — open console for details.</div>`;
  }
}

function renderProducts(products){
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '';
  if(!products.length){
    grid.innerHTML = `<div style="color:var(--muted)">No products yet — edit <code>data/products.json</code> to add items.</div>`;
    return;
  }

  for(const p of products){
    const div = document.createElement('div');
    div.className = 'product';
    div.setAttribute('data-category', p.category || 'Uncategorized');

    const imgUrl = p.image || `https://via.placeholder.com/600x600?text=${encodeURIComponent(p.name)}`;

    div.innerHTML = `
      <div class="img" style="background-image:url('${imgUrl}')"></div>
      <div class="meta">
        <h4>${escapeHtml(p.name)}</h4>
        <div class="price">PKR ${formatNumber(p.price)}</div>
      </div>
      <p>${escapeHtml(p.description || '')}</p>
      <div class="actions">
        <div class="featured-badge">${escapeHtml(p.category || '')}</div>
        <button class="order-btn" data-name="${escapeAttr(p.name)}" data-price="${p.price}">Order</button>
      </div>
    `;
    grid.appendChild(div);
  }

  // attach order handlers
  document.querySelectorAll('.order-btn').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const name = btn.dataset.name;
      const price = btn.dataset.price;
      const msg = encodeURIComponent(`Hello AF Collection, I would like to order:\n\nProduct: ${name}\nPrice: PKR ${price}\n\nPlease confirm availability and shipping to my address.`);
      window.open(`${WHATSAPP_URL_BASE}${WHATSAPP_NUMBER.replace(/\+/,'')}?text=${msg}`, '_blank');
    })
  });
}

// simple filters
document.querySelectorAll('.nav-btn').forEach(b=>{
  b.addEventListener('click', () => {
    const filter = b.getAttribute('data-filter');
    document.querySelectorAll('.product').forEach(p=>{
      if(filter === 'all') p.style.display = '';
      else p.style.display = (p.getAttribute('data-category') === filter) ? '' : 'none';
    });
    // active state
    document.querySelectorAll('.nav-btn').forEach(x=>x.style.outline='none');
    b.style.outline = '2px solid rgba(201,161,79,0.12)';
  });
});

// helpers
function formatNumber(n){
  if(n === undefined || n === null) return '';
  return Number(n).toLocaleString('en-PK');
}
function escapeHtml(s){ if(!s) return ''; return String(s).replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];}); }
function escapeAttr(s){ return escapeHtml(s).replace(/"/g,'&quot;'); }

// start
loadProducts();
