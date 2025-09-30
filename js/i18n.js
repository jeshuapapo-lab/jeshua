window.I18N = (function() {
  const messages = {
    es: {
      title_home: "JASA Store - Inicio",
      title_about: "JASA Store - Quiénes somos",
      title_contact: "JASA Store - Contacto",
      title_messages: "JASA Store - Mensajes",
      nav_home: "Inicio",
      nav_about: "Quiénes somos",
      nav_contact: "Contacto",
      nav_messages: "Mensajes",
      hero_title: "Computadoras potentes al mejor precio",
      hero_sub: "Explora laptops, desktops y accesorios seleccionados por expertos.",
      hero_cta: "Ver productos",
      products_title: "Productos destacados",
      filter_label: "Ordenar:",
      filter_popular: "Populares",
      filter_price_asc: "Precio: menor a mayor",
      filter_price_desc: "Precio: mayor a menor",
      cat_all: "Todo",
      cat_computers: "Computadoras",
      cat_phones: "Teléfonos",
      cat_audio: "Audio",
      cat_accessories: "Accesorios",
      add_to_cart: "Agregar",
      remove: "Quitar",
      qty: "Cant.",
      cart_title: "Tu carrito",
      cart_total: "Total",
      cart_checkout: "Proceder al pago",
      footer_rights: "Todos los derechos reservados",
      about_title: "Sobre TechStore",
      about_body: "Somos una tienda especializada en computadoras y accesorios con asesoría experta.",
      brand_name: "JASA Store",
      auth_signin: "Iniciar sesión",
      auth_account: "Mi cuenta",
      auth_signout: "Cerrar sesión",
      auth_join_title: "Crea tu cuenta",
      auth_name: "Nombre",
      auth_email: "Correo electrónico",
      auth_password: "Contraseña",
      auth_submit: "Continuar",
      card_add: "Agregar tarjeta",
      card_title: "Nueva tarjeta",
      card_holder: "Titular",
      card_number: "Número de tarjeta",
      card_exp: "Expiración (MM/AA)",
      card_cvc: "CVC",
      card_save: "Guardar",
      card_saved: "Tarjeta guardada",
      card_invalid: "Tarjeta no válida",
      discount_applied: "Descuento de miembro aplicado",
      contact_title: "Contacto",
      contact_desc: "Déjanos un mensaje y te responderemos pronto.",
      contact_name: "Nombre",
      contact_email: "Correo electrónico",
      contact_message: "Mensaje",
      contact_send: "Enviar",
      messages_title: "Mensajes recibidos",
      empty_messages: "No hay mensajes aún.",
      price: "Precio"
    },
    en: {
      title_home: "JASA Store - Home",
      title_about: "JASA Store - About",
      title_contact: "JASA Store - Contact",
      title_messages: "JASA Store - Messages",
      nav_home: "Home",
      nav_about: "About",
      nav_contact: "Contact",
      nav_messages: "Messages",
      hero_title: "Powerful computers at the best price",
      hero_sub: "Explore laptops, desktops and accessories curated by experts.",
      hero_cta: "Browse products",
      products_title: "Featured products",
      filter_label: "Sort:",
      filter_popular: "Popular",
      filter_price_asc: "Price: low to high",
      filter_price_desc: "Price: high to low",
      cat_all: "All",
      cat_computers: "Computers",
      cat_phones: "Phones",
      cat_audio: "Audio",
      cat_accessories: "Accessories",
      add_to_cart: "Add",
      remove: "Remove",
      qty: "Qty",
      cart_title: "Your cart",
      cart_total: "Total",
      cart_checkout: "Checkout",
      footer_rights: "All rights reserved",
      about_title: "About JASA Store",
      about_body: "We are a store specialized in computers and accessories with expert advice.",
      brand_name: "JASA Store",
      auth_signin: "Sign in",
      auth_account: "My account",
      auth_signout: "Sign out",
      auth_join_title: "Create your account",
      auth_name: "Name",
      auth_email: "Email",
      auth_password: "Password",
      auth_submit: "Continue",
      card_add: "Add card",
      card_title: "New card",
      card_holder: "Cardholder",
      card_number: "Card number",
      card_exp: "Expiry (MM/YY)",
      card_cvc: "CVC",
      card_save: "Save",
      card_saved: "Card saved",
      card_invalid: "Invalid card",
      discount_applied: "Member discount applied",
      contact_title: "Contact",
      contact_desc: "Leave us a message and we will reply soon.",
      contact_name: "Name",
      contact_email: "Email",
      contact_message: "Message",
      contact_send: "Send",
      messages_title: "Received messages",
      empty_messages: "No messages yet.",
      price: "Price"
    }
  };

  function getLang() {
    try { return localStorage.getItem("lang") || (navigator.language || "es").startsWith("es") ? "es" : "en"; } catch(_) { return "es"; }
  }

  function setLang(lang) {
    try { localStorage.setItem("lang", lang); } catch(_) {}
    applyTranslations(lang);
  }

  function t(key, lang = getLang()) {
    return messages[lang]?.[key] ?? key;
  }

  function applyTranslations(lang = getLang()) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(node => {
      const key = node.getAttribute("data-i18n");
      const value = t(key, lang);
      if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
        node.placeholder = value;
      } else if (node.tagName === "TITLE") {
        node.textContent = value;
        document.title = value;
      } else {
        node.textContent = value;
      }
    });
  }

  return { t, getLang, setLang, applyTranslations };
})();


