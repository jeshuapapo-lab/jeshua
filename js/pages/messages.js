function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString(I18N.getLang() === 'es' ? 'es-ES' : 'en-US');
}

document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("messagesList");
  const empty = document.getElementById("emptyState");
  const messages = Store.getMessages().slice().reverse();

  if (!messages.length) {
    empty?.removeAttribute('hidden');
    return;
  }

  for (const m of messages) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="body">
        <div class="title">${m.name} · <span class="muted">${m.email}</span></div>
        <div class="muted">${formatDate(m.createdAt)}</div>
        <p>${m.message.replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</p>
      </div>
    `;
    list?.appendChild(card);
  }

  const form = document.getElementById('messageForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('msgName').value.trim();
    const email = document.getElementById('msgEmail').value.trim();
    const message = document.getElementById('msgText').value.trim();
    if (!name || !email || !message) return;
    Store.saveMessage({ name, email, message });
    window.location.reload();
  });
});


