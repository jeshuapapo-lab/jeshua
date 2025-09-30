document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    if (!name || !email || !message) return;
    Store.saveMessage({ name, email, message });
    form.reset();
    alert(I18N.getLang() === 'es' ? 'Mensaje enviado. ¡Gracias!' : 'Message sent. Thank you!');
    window.location.href = 'messages.html';
  });
});


