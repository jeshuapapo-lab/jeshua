function formatPrice(value) { return `$${value.toFixed(2)}`; }

function renderProducts(list) {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  const lang = I18N.getLang();
  grid.innerHTML = "";
  for (const p of list) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name[lang]}">
      <div class="body">
        <div class="title">${p.name[lang]}</div>
        <div class="price-row">
          <div>
            <div class="muted">${I18N.t('price')}</div>
            <div class="price">${formatPrice(p.price)}</div>
          </div>
          <button class="btn btn-primary" data-id="${p.id}" data-i18n="add_to_cart">Agregar</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  }
  I18N.applyTranslations();
}

function sortProducts(mode, items) {
  const arr = [...items];
  if (mode === "price_asc") arr.sort((a,b) => a.price - b.price);
  else if (mode === "price_desc") arr.sort((a,b) => b.price - a.price);
  else arr.sort((a,b) => b.popularity - a.popularity);
  return arr;
}

document.addEventListener("DOMContentLoaded", () => {
  const select = document.getElementById("sortSelect");
  let currentCat = 'all';
  const apply = () => {
    const base = currentCat === 'all' ? window.PRODUCTS : window.PRODUCTS.filter(p => p.category === currentCat);
    renderProducts(sortProducts(select?.value || 'popular', base));
  };
  apply();

  select?.addEventListener("change", () => {
    apply();
  });

  document.getElementById("productGrid")?.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const id = target.dataset.id;
    if (!id) return;
    Store.addToCart(id, 1);
  });

  const chips = document.getElementById('categoryChips');
  chips?.addEventListener('click', (e) => {
    const btn = e.target;
    if (!(btn instanceof HTMLElement)) return;
    const cat = btn.dataset.cat;
    if (!cat) return;
    currentCat = cat;
    chips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    apply();
  });
});


