document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('adminLogin');
  const section = document.getElementById('ordersSection');
  const list = document.getElementById('ordersList');
  const ORDERS_KEY = 'orders';

  const render = () => {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]').slice().reverse();
    list.innerHTML = '';
    for (const o of orders) {
      const card = document.createElement('article');
      card.className = 'card';
      const items = o.items.map(i => `${i.name[I18N.getLang()]} x${i.qty} - $${(i.price*i.qty).toFixed(2)}`).join('<br>');
      card.innerHTML = `
        <div class="body">
          <div class="title">#${o.id.slice(0,8)} · ${o.user.name} (${o.user.email})</div>
          <div class="muted">${new Date(o.createdAt).toLocaleString(I18N.getLang()==='es'?'es-ES':'en-US')}</div>
          <p>${items}</p>
          <div><strong>Total: $${o.total.toFixed(2)}</strong> <span class="muted">(Desc: $${o.discount.toFixed(2)})</span></div>
        </div>
      `;
      list.appendChild(card);
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('adminUser').value.trim();
    const p = document.getElementById('adminPass').value.trim();
    if (u === 'admin' && p === 'admin123') {
      form.setAttribute('hidden','');
      section.removeAttribute('hidden');
      render();
    } else {
      alert(I18N.getLang()==='es' ? 'Credenciales incorrectas' : 'Wrong credentials');
    }
  });
});


