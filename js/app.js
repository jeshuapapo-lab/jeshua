// Utilities: storage with fallback
const storage = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(_) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch(_) {}
  }
};

// Auth state
const USER_KEY = "user";
let currentUser = storage.get(USER_KEY, null);
function setUser(user) { currentUser = user; storage.set(USER_KEY, user); updateAuthUI(); renderCart(); }
function signOut() { currentUser = null; storage.set(USER_KEY, null); updateAuthUI(); renderCart(); }

function updateAuthUI() {
  const btn = document.getElementById("authButton");
  const pill = document.getElementById("memberPill");
  const addCard = document.getElementById('addCardBtn');
  if (!btn) return;
  if (currentUser) {
    btn.textContent = I18N.t('auth_signout');
    pill?.removeAttribute('hidden');
    addCard?.removeAttribute('hidden');
  } else {
    btn.textContent = I18N.t('auth_signin');
    pill?.setAttribute('hidden', '');
    addCard?.setAttribute('hidden', '');
  }
}

// Cart state
const CART_KEY = "cart";
const cart = storage.get(CART_KEY, {}); // { productId: quantity }

function saveCart() { storage.set(CART_KEY, cart); updateCartCount(); renderCart(); }

function addToCart(productId, qty = 1) {
  cart[productId] = (cart[productId] || 0) + qty;
  if (cart[productId] <= 0) delete cart[productId];
  saveCart();
}

function removeFromCart(productId) { delete cart[productId]; saveCart(); }

function cartItemsDetailed() {
  return Object.entries(cart).map(([id, quantity]) => {
    const product = window.PRODUCTS.find(p => p.id === id);
    return { ...product, quantity };
  }).filter(Boolean);
}

function cartTotal() {
  const subtotal = cartItemsDetailed().reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = currentUser ? subtotal * 0.10 : 0; // 10% member discount
  return { subtotal, discount, total: subtotal - discount };
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (el) el.textContent = String(Object.values(cart).reduce((a, b) => a + b, 0));
}

function renderCart() {
  const container = document.getElementById("cartItems");
  if (!container) return;
  const lang = I18N.getLang();
  container.innerHTML = "";
  for (const item of cartItemsDetailed()) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${item.image}" alt="${item.name[lang]}">
      <div>
        <div class="title">${item.name[lang]}</div>
        <div class="muted">${I18N.t('price')}: $${item.price.toFixed(2)}</div>
        <div class="qty">
          <button data-action="dec" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button data-action="inc" data-id="${item.id}">+</button>
          <button class="icon-button" data-action="remove" data-id="${item.id}">🗑</button>
        </div>
      </div>
      <div class="price">$${(item.price * item.quantity).toFixed(2)}</div>
    `;
    container.appendChild(row);
  }
  const totalData = cartTotal();
  const totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = `$${totalData.total.toFixed(2)}`;
  const discountRow = document.getElementById('discountRow');
  if (discountRow) {
    if (totalData.discount > 0) {
      discountRow.innerHTML = `-10% · ${I18N.t('discount_applied')} <strong>-$${totalData.discount.toFixed(2)}</strong>`;
      discountRow.removeAttribute('hidden');
    } else {
      discountRow.setAttribute('hidden', '');
    }
  }

  // Card selection for checkout
  const wrap = document.getElementById('cardSelectWrap');
  const label = document.getElementById('cardSelectLabel');
  const select = document.getElementById('cardSelect');
  if (wrap && label && select) {
    if (currentUser) {
      const cards = storage.get('cards', []).filter(c => c.user === currentUser.email);
      select.innerHTML = '';
      for (const c of cards) {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.brand} •••• ${c.last4} (${c.exp})`;
        select.appendChild(opt);
      }
      label.style.display = cards.length ? 'grid' : 'none';
    } else {
      label.style.display = 'none';
    }
  }
}

// Drawer open/close
function openCart() {
  document.getElementById("cartDrawer")?.classList.add("open");
  document.getElementById("overlay")?.removeAttribute("hidden");
}
function closeCart() {
  document.getElementById("cartDrawer")?.classList.remove("open");
  document.getElementById("overlay")?.setAttribute("hidden", "");
}

// Messages storage
const MSG_KEY = "messages";
function saveMessage(message) {
  const list = storage.get(MSG_KEY, []);
  list.push({ ...message, id: cryptoRandomId(), createdAt: Date.now() });
  storage.set(MSG_KEY, list);
}
function getMessages() { return storage.get(MSG_KEY, []); }

function cryptoRandomId() {
  if (window.crypto?.getRandomValues) {
    const arr = new Uint32Array(4);
    window.crypto.getRandomValues(arr);
    return Array.from(arr).map(n => n.toString(16).padStart(8, '0')).join('');
  }
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

// Global listeners
window.addEventListener("DOMContentLoaded", () => {
  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Language
  const switcher = document.getElementById("langSwitcher");
  if (switcher) {
    const current = I18N.getLang();
    switcher.value = current;
    I18N.applyTranslations(current);
    switcher.addEventListener("change", () => I18N.setLang(switcher.value));
  } else {
    I18N.applyTranslations();
  }

  // Auth button
  document.getElementById('authButton')?.addEventListener('click', () => {
    if (currentUser) { signOut(); }
    else openAuth();
  });
  updateAuthUI();

  // Auth modal
  document.getElementById('closeAuth')?.addEventListener('click', closeAuth);
  document.getElementById('authModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAuth();
  });
  document.getElementById('authForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('authName').value.trim();
    const email = document.getElementById('authEmail').value.trim();
    const pass = document.getElementById('authPass').value.trim();
    if (!name || !email) return;
    // Basic email format validation
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) { alert(I18N.getLang()==='es' ? 'Correo no válido' : 'Invalid email'); return; }
    // Fake email verification step
    const code = Math.floor(100000 + Math.random()*900000);
    const promptMsg = I18N.getLang()==='es' ? `Hemos enviado un código a ${email}. Ingresa el código: ${code}` : `We sent a code to ${email}. Enter the code: ${code}`;
    const entered = prompt(promptMsg);
    if (String(entered) !== String(code)) { alert(I18N.getLang()==='es' ? 'Código incorrecto' : 'Wrong code'); return; }
    setUser({ name, email });
    closeAuth();
    alert(I18N.getLang() === 'es' ? '¡Bienvenido a JASA Store! Descuento activado.' : 'Welcome to JASA Store! Discount enabled.');
  });

  // Cards
  document.getElementById('addCardBtn')?.addEventListener('click', openCard);
  document.getElementById('closeCard')?.addEventListener('click', closeCard);
  document.getElementById('cardModal')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) closeCard(); });
  document.getElementById('cardForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) return openAuth();
    const holder = document.getElementById('cardHolder').value.trim();
    const number = document.getElementById('cardNumber').value.replace(/\s+/g,'');
    const exp = document.getElementById('cardExp').value.trim();
    const cvc = document.getElementById('cardCvc').value.trim();
    if (!holder || !number || !exp || !cvc) return;
    if (!luhnValid(number)) { alert(I18N.t('card_invalid')); return; }
    const cards = storage.get('cards', []);
    cards.push({ id: cryptoRandomId(), user: currentUser.email, holder, last4: number.slice(-4), exp, brand: detectBrand(number) });
    storage.set('cards', cards);
    closeCard();
    alert(I18N.t('card_saved'));
  });

  // Cart
  document.getElementById("cartButton")?.addEventListener("click", openCart);
  document.getElementById("closeCart")?.addEventListener("click", closeCart);
  document.getElementById("overlay")?.addEventListener("click", closeCart);
  document.getElementById("cartItems")?.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if (!action || !id) return;
    if (action === "inc") addToCart(id, 1);
    if (action === "dec") addToCart(id, -1);
    if (action === "remove") removeFromCart(id);
  });

  // Checkout
  document.getElementById('checkoutBtn')?.addEventListener('click', checkout);

  updateCartCount();
  renderCart();
  updateAuthUI();

  // Chatbot
  initChatbot();
});

// Expose minimal API
function openAuth() {
  document.getElementById('authModal')?.removeAttribute('hidden');
}
function closeAuth() {
  document.getElementById('authModal')?.setAttribute('hidden', '');
}

window.Store = { addToCart, removeFromCart, cartItemsDetailed, cartTotal, saveMessage, getMessages };

// Chatbot basic Q&A
function initChatbot() {
  const launcher = document.getElementById('chatLauncher');
  const bot = document.getElementById('chatbot');
  const close = document.getElementById('closeChat');
  const clear = document.getElementById('clearChat');
  const toggleSettings = document.getElementById('toggleSettings');
  const settings = document.getElementById('chatSettings');
  const settingsForm = document.getElementById('aiSettingsForm');
  const keyInput = document.getElementById('aiKey');
  const modelInput = document.getElementById('aiModel');
  const baseInput = document.getElementById('aiBase');
  const body = document.getElementById('chatBody');
  const input = document.getElementById('chatInput');
  const send = document.getElementById('sendChat');
  if (!launcher || !bot || !close || !body || !input || !send) return;
  const say = (text, who='bot') => {
    const row = document.createElement('div');
    row.className = 'chat-row';
    const bubble = document.createElement('div');
    bubble.className = `bubble ${who === 'me' ? 'me' : 'bot'}`;
    bubble.textContent = text;
    row.appendChild(bubble);
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
  };
  const greet = () => say(I18N.getLang()==='es' ? 'Hola, soy JASA Bot. ¿En qué te ayudo?' : 'Hi, I am JASA Bot. How can I help?');
  const suggestProducts = (category) => {
    const lang = I18N.getLang();
    const items = (window.PRODUCTS || []).filter(p => !category || p.category === category).slice(0, 4);
    if (!items.length) return;
    const row = document.createElement('div');
    row.className = 'chat-row';
    const bubble = document.createElement('div');
    bubble.className = 'bubble bot';
    bubble.innerHTML = (lang==='es' ? 'Te recomiendo:' : 'Recommended:');
    const wrap = document.createElement('div');
    wrap.className = 'suggest';
    for (const i of items) {
      const b = document.createElement('button');
      b.className = 's-btn';
      b.textContent = `${i.name[lang]} · $${i.price.toFixed(0)}`;
      b.addEventListener('click', () => { Store.addToCart(i.id, 1); say((lang==='es'?'Añadido: ':'Added: ')+i.name[lang]); openCart(); });
      wrap.appendChild(b);
    }
    bubble.appendChild(wrap);
    row.appendChild(bubble);
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
  };
  const answer = (q) => {
    const L = I18N.getLang();
    const t = q.toLowerCase();
    if (/hola|buenas|hi|hello|buen\s*d[ií]a|buenas\s*tardes|buenas\s*noches/.test(t)) return L==='es' ? '¡Hola! ¿Buscas algo en particular? Di "laptop", "teléfono" o "audífonos".' : 'Hi! Looking for something? Say "laptop", "phone" or "headphones".';
    if (/(c[oó]mo\s+est[aá]s|como\s+estas|qu[eé]\s*tal)/.test(t)) return L==='es' ? '¡Muy bien! Gracias por preguntar 😊 ¿Qué producto buscas hoy?' : "I'm great! Thanks for asking 😊 What are you looking for today?";
    if (/(gracias|thank\s*you|ty)/.test(t)) return L==='es' ? 'Con gusto 🙌' : 'You’re welcome 🙌';
    if (/(ayuda|help)/.test(t)) return L==='es' ? 'Puedo ayudarte a elegir por categoría o presupuesto. Prueba con: "teléfono", "audífonos" o "computadora".' : 'I can help by category or budget. Try: "phone", "headphones" or "laptop".';
    if (/precio|price/.test(t)) return L==='es' ? 'Los precios están en cada tarjeta de producto.' : 'Prices are shown on each product card.';
    if (/env[ií]o|shipping/.test(t)) return L==='es' ? 'Enviamos a todo el país. Tiempos: 2-5 días.' : 'We ship nationwide. ETA: 2-5 days.';
    if (/garant[ií]a|warranty/.test(t)) return L==='es' ? 'Todos los productos tienen 1 año de garantía.' : 'All products include 1 year warranty.';
    if (/descuento|discount/.test(t)) return L==='es' ? 'Crea tu cuenta para obtener 10% de descuento.' : 'Create your account to get a 10% discount.';
    if (/contacto|support|soporte/.test(t)) return L==='es' ? 'Usa la página Contacto para escribirnos.' : 'Use the Contact page to write to us.';
    if (/laptop|computadora|pc/.test(t)) { setTimeout(()=>suggestProducts('computers'), 50); return L==='es'?'Aquí tienes algunas laptops:':'Here are some laptops:'; }
    if (/tel[eé]fono|phone|celular/.test(t)) { setTimeout(()=>suggestProducts('phones'), 50); return L==='es'?'Algunas opciones de teléfonos:':'Some phone options:'; }
    if (/aud[ií]fonos|headphones|earbuds|auriculares|audio/.test(t)) { setTimeout(()=>suggestProducts('audio'), 50); return L==='es'?'Opciones de audio:':'Audio options:'; }
    // Small-talk fallback
    const fallbacksEs = [
      'No estoy seguro, pero puedo ayudarte a buscar.',
      'Puedo recomendarte algo si me dices el tipo de producto.',
      '¿Prefieres algo económico o de alto rendimiento?'
    ];
    const fallbacksEn = [
      'Not sure, but I can help you look.',
      'I can recommend something if you tell me the category.',
      'Do you prefer budget or high performance?'
    ];
    return (L==='es' ? fallbacksEs : fallbacksEn)[Math.floor(Math.random()*3)];
  };
  launcher.addEventListener('click', () => { bot.removeAttribute('hidden'); if (!body.childElementCount) greet(); });
  close.addEventListener('click', () => bot.setAttribute('hidden',''));
  clear.addEventListener('click', () => { body.innerHTML=''; greet(); });
  toggleSettings?.addEventListener('click', () => {
    if (!settings) return;
    if (settings.classList.contains('show')) settings.classList.remove('show');
    else {
      if (window.AI) {
        keyInput.value = AI.getKey();
        modelInput.value = AI.getModel();
        baseInput.value = AI.getBase();
      }
      settings.classList.add('show');
    }
  });
  settingsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!window.AI) return;
    AI.setKey(keyInput.value.trim());
    if (modelInput.value.trim()) AI.setModel(modelInput.value.trim());
    if (baseInput.value.trim()) AI.setBase(baseInput.value.trim());
    settings.classList.remove('show');
    say(I18N.getLang()==='es'?'Configuración guardada.':'Settings saved.', 'bot');
  });
  const history = [];
  const sysPrompt = () => (
    I18N.getLang()==='es'
      ? 'Eres JASA Bot, asistente de una tienda de tecnología (computadoras, teléfonos, audio y accesorios). Eres útil, breve y propones productos cuando convenga. Idioma español.'
      : 'You are JASA Bot, assistant for a tech store (computers, phones, audio, accessories). Be helpful, concise and propose products when relevant. Language English.'
  );

  const sendMsg = async () => {
    const v = input.value.trim();
    if (!v) return;
    say(v, 'me');
    input.value = '';
    // Hybrid: rule-based first, then optional AI fallback
    const ruled = answer(v);
    say(ruled, 'bot');
    history.push({ role: 'user', content: v });
    history.push({ role: 'assistant', content: ruled });
    if (window.AI?.hasKey()) {
      try {
        const aiReply = await AI.chat([{ role: 'system', content: sysPrompt() }, ...history].slice(-10));
        say(aiReply, 'bot');
        history.push({ role: 'assistant', content: aiReply });
      } catch (err) {
        console.warn('AI error', err);
      }
    }
  };
  send.addEventListener('click', sendMsg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });
}

// Orders
const ORDERS_KEY = 'orders';
function checkout() {
  const items = cartItemsDetailed();
  if (!items.length) { alert(I18N.getLang()==='es' ? 'Tu carrito está vacío' : 'Your cart is empty'); return; }
  if (!currentUser) { openAuth(); return; }
  const cards = storage.get('cards', []).filter(c => c.user === currentUser.email);
  if (!cards.length) { alert(I18N.getLang()==='es' ? 'Agrega una tarjeta para continuar' : 'Add a card to continue'); openCard(); return; }
  const totals = cartTotal();
  const order = {
    id: cryptoRandomId(),
    user: currentUser,
    items: items.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.quantity })),
    subtotal: totals.subtotal,
    discount: totals.discount,
    total: totals.total,
    cardLast4: cards[0].last4,
    createdAt: Date.now()
  };
  const orders = storage.get(ORDERS_KEY, []);
  orders.push(order);
  storage.set(ORDERS_KEY, orders);
  // Clear cart
  for (const k of Object.keys(cart)) delete cart[k];
  saveCart();
  alert(I18N.getLang()==='es' ? 'Compra realizada. ¡Gracias!' : 'Order placed. Thank you!');
}

// Card helpers
function openCard() { document.getElementById('cardModal')?.removeAttribute('hidden'); }
function closeCard() { document.getElementById('cardModal')?.setAttribute('hidden',''); }
function luhnValid(num) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
}
function detectBrand(num) {
  if (/^4/.test(num)) return 'Visa';
  if (/^5[1-5]/.test(num)) return 'Mastercard';
  if (/^3[47]/.test(num)) return 'AmEx';
  return 'Card';
}


