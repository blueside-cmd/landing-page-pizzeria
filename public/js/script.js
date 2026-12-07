/* ============================================================
   RETRO PIZZA — Interacciones y lógica del pedido
   ============================================================ */

(() => {
  'use strict';

  /* Número ficticio de ejemplo. Reemplázalo por el número real:
     57 + celular de 10 dígitos, sin espacios, ni +, ni guiones. */
  const WHATSAPP_NUMBER = '573001234567';

  const DELIVERY_FEE = 5000;
  const FREE_DELIVERY_FROM = 60000;
  const MAX_QTY = 20;

  const PRODUCTS = {
    'pizza-margarita': {
      name: 'Pizza Margarita',
      price: 24000,
      image: 'img/margarita.webp'
    },
    'pizza-pepperoni': {
      name: 'Pizza Pepperoni',
      price: 28000,
      image: 'img/pepperoni.webp'
    },
    'pizza-hawaiana': {
      name: 'Pizza Hawaiana',
      price: 28000,
      image: 'img/hawaiana.webp'
    },
    'pizza-cuatro-quesos': {
      name: 'Pizza Cuatro Quesos',
      price: 32000,
      image: 'img/cuatro-quesos.webp'
    },
    'pizza-carnes': {
      name: 'Pizza Carnes',
      price: 35000,
      image: 'img/carnes.webp'
    },
    'pizza-vegetariana': {
      name: 'Pizza Vegetariana',
      price: 27000,
      image: 'img/vegetariana.webp'
    },
    'combo-duo': {
      name: 'Combo Dúo Retro (2 pizzas medianas + bebida)',
      price: 46900,
      image: 'img/pepperoni.webp',
      freeDelivery: true
    }
  };

  const numberFormat = new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 0
  });

  const formatCOP = (value) => `$${numberFormat.format(value)}`;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => motionQuery.matches;

  document.documentElement.classList.replace('no-js', 'js');

  /* ---------- Año del footer ---------- */
  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  /* ---------- Header con sombra al hacer scroll ---------- */
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- Menú móvil ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');

  const closeNav = (returnFocus = false) => {
    if (!navToggle || !siteNav) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
    if (returnFocus) navToggle.focus();
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeNav();
        return;
      }
      siteNav.classList.add('is-open');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Cerrar menú');
      document.body.classList.add('nav-open');
    });

    document.querySelectorAll('.site-header a').forEach((link) => {
      link.addEventListener('click', () => closeNav());
    });

    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      if (siteNav.classList.contains('is-open') && !event.target.closest('.site-header')) {
        closeNav();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeNav(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeNav();
    });
  }

  /* ---------- Scrollspy del menú principal ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const setCurrent = (id) => {
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${id}`) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const spyObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) setCurrent(visible.target.id);
    }, {
      rootMargin: '-30% 0px -55% 0px',
      threshold: [0, 0.1, 0.4, 0.8]
    });

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------- Animaciones de aparición ---------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* ---------- Formulario de pedido ---------- */
  const form = document.getElementById('order-form');

  if (!form) return;

  const nameInput = document.getElementById('nombre');
  const phoneInput = document.getElementById('telefono');
  const productSelect = document.getElementById('producto');
  const quantityInput = document.getElementById('cantidad');
  const addressInput = document.getElementById('direccion');
  const addressField = document.getElementById('direccion-field');
  const notesInput = document.getElementById('notas');
  const formStatus = document.getElementById('form-status');
  const orderAnnouncement = document.getElementById('order-announcement');
  const deliveryRadios = Array.from(form.querySelectorAll('input[name="entrega"]'));
  const deliveryFieldset = form.querySelector('.delivery-fieldset');

  const summaryImage = document.getElementById('summary-img');
  const summaryPlaceholder = document.querySelector('.summary-placeholder');
  const summaryName = document.getElementById('summary-name');
  const summaryQty = document.getElementById('summary-qty');
  const summarySubtotal = document.getElementById('summary-subtotal');
  const summaryDelivery = document.getElementById('summary-delivery');
  const summaryTotal = document.getElementById('summary-total');
  const summaryNote = document.getElementById('summary-note');
  const submitTotal = document.getElementById('submit-total');

  const fieldMap = {
    nombre: {
      control: nameInput,
      wrapper: nameInput.closest('.field'),
      error: document.getElementById('nombre-error')
    },
    telefono: {
      control: phoneInput,
      wrapper: phoneInput.closest('.field'),
      error: document.getElementById('telefono-error')
    },
    producto: {
      control: productSelect,
      wrapper: productSelect.closest('.field'),
      error: document.getElementById('producto-error')
    },
    cantidad: {
      control: quantityInput,
      wrapper: quantityInput.closest('.field'),
      error: document.getElementById('cantidad-error')
    },
    entrega: {
      control: deliveryFieldset,
      focusEl: deliveryRadios[0],
      wrapper: deliveryFieldset,
      error: document.getElementById('entrega-error')
    },
    direccion: {
      control: addressInput,
      wrapper: addressField,
      error: document.getElementById('direccion-error')
    }
  };

  const touched = new Set();

  const getProduct = () => PRODUCTS[productSelect.value] || null;
  const getDelivery = () => {
    const checked = form.querySelector('input[name="entrega"]:checked');
    return checked ? checked.value : '';
  };
  const getQuantity = () => {
    const raw = quantityInput.value.trim();
    if (raw === '') return NaN;
    const value = Number(raw);
    return Number.isInteger(value) ? value : NaN;
  };
  const normalizePhone = () => {
    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('57')) {
      return digits.slice(2);
    }
    // No truncar números inválidos: 11 dígitos deben fallar la validación.
    return digits;
  };

  const setFieldError = (key, message) => {
    const field = fieldMap[key];
    if (!field) return;

    if (field.error) field.error.textContent = message;
    field.wrapper.classList.toggle('has-error', Boolean(message));

    if (field.control) {
      if (message) {
        field.control.setAttribute('aria-invalid', 'true');
      } else {
        field.control.removeAttribute('aria-invalid');
      }
    }
  };

  const getFieldError = (key) => {
    switch (key) {
      case 'nombre': {
        const value = nameInput.value.trim();
        if (!value) return 'Escribe tu nombre completo.';
        if (value.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
        if (value.length > 60) return 'El nombre no puede superar los 60 caracteres.';
        return '';
      }
      case 'telefono': {
        const digits = normalizePhone();
        if (!digits) return 'Escribe tu número de WhatsApp.';
        if (!/^3\d{9}$/.test(digits)) {
          return 'Ingresa un celular colombiano de 10 dígitos que empiece por 3. Ej. 300 123 4567.';
        }
        return '';
      }
      case 'producto':
        return getProduct() ? '' : 'Elige una pizza o promoción.';
      case 'cantidad': {
        const raw = quantityInput.value.trim();
        const quantity = Number(raw);
        if (raw === '' || !Number.isInteger(quantity)) return 'Escribe una cantidad entera.';
        if (quantity < 1 || quantity > MAX_QTY) {
          return `La cantidad debe estar entre 1 y ${MAX_QTY}.`;
        }
        return '';
      }
      case 'entrega':
        return getDelivery() ? '' : 'Elige cómo quieres recibir tu pedido.';
      case 'direccion': {
        if (getDelivery() !== 'domicilio') return '';
        const value = addressInput.value.trim();
        if (!value) return 'Escribe tu dirección de entrega.';
        if (value.length < 8) return 'Incluye calle, número y barrio (mínimo 8 caracteres).';
        if (value.length > 120) return 'La dirección no puede superar los 120 caracteres.';
        return '';
      }
      default:
        return '';
    }
  };

  const validateField = (key) => {
    const message = getFieldError(key);
    setFieldError(key, message);
    return !message;
  };

  const updateSummary = () => {
    const product = getProduct();
    const quantity = getQuantity();
    const hasValidQuantity = Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QTY;
    const subtotal = product && hasValidQuantity ? product.price * quantity : 0;
    const delivery = getDelivery();

    let fee = 0;
    let deliveryLabel = '—';

    if (product) {
      if (delivery === 'domicilio') {
        if (product.freeDelivery || subtotal >= FREE_DELIVERY_FROM) {
          fee = 0;
          deliveryLabel = 'Gratis';
        } else {
          fee = DELIVERY_FEE;
          deliveryLabel = formatCOP(DELIVERY_FEE);
        }
      } else if (delivery === 'recoger') {
        deliveryLabel = 'Recoges en el local';
      }
    }

    const total = product && hasValidQuantity ? subtotal + fee : 0;

    summaryName.textContent = product ? product.name : 'Elige un producto';
    summaryQty.textContent = product
      ? (hasValidQuantity ? `Cantidad: ${quantity}` : 'Cantidad pendiente')
      : 'Aún no has elegido';
    summarySubtotal.textContent = product ? formatCOP(subtotal) : '$0';
    summaryDelivery.textContent = product ? deliveryLabel : '—';
    summaryTotal.textContent = product ? formatCOP(total) : '$0';
    submitTotal.textContent = product && hasValidQuantity ? `· ${formatCOP(total)}` : '';

    if (product) {
      summaryImage.src = product.image;
      summaryImage.hidden = false;
      if (summaryPlaceholder) summaryPlaceholder.hidden = true;
    } else {
      summaryImage.hidden = true;
      if (summaryPlaceholder) summaryPlaceholder.hidden = false;
    }

    if (!product) {
      summaryNote.textContent = 'Elige un producto para ver el total y el costo de domicilio.';
    } else if (delivery === 'recoger') {
      summaryNote.textContent = 'Recoges en el local: no hay costo de domicilio.';
    } else if (product.freeDelivery) {
      summaryNote.textContent = 'Tu combo incluye domicilio gratis.';
    } else if (subtotal >= FREE_DELIVERY_FROM) {
      summaryNote.textContent = '¡Domicilio gratis desbloqueado!';
    } else {
      const missing = FREE_DELIVERY_FROM - subtotal;
      summaryNote.textContent = `Te faltan ${formatCOP(missing)} para obtener el domicilio gratis.`;
    }
  };

  const syncDeliveryFields = () => {
    const isPickup = getDelivery() === 'recoger';
    addressField.hidden = isPickup;
    addressInput.required = !isPickup;
    if (isPickup) setFieldError('direccion', '');
  };

  const showStatus = (type, message, url) => {
    if (!formStatus) return;

    formStatus.hidden = false;
    formStatus.className = `form-status is-${type}`;
    formStatus.textContent = '';

    const text = document.createElement('p');
    text.textContent = message;
    formStatus.appendChild(text);

    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Abrir WhatsApp con mi pedido';
      formStatus.appendChild(link);
    }
  };

  const buildWhatsAppUrl = () => {
    const product = getProduct();
    const quantity = getQuantity();
    const delivery = getDelivery();
    const subtotal = product.price * quantity;
    const fee = delivery === 'domicilio' && !(product.freeDelivery || subtotal >= FREE_DELIVERY_FROM)
      ? DELIVERY_FEE
      : 0;
    const total = subtotal + fee;
    const deliveryLabel = delivery === 'domicilio' ? 'Domicilio' : 'Recoger en el local';
    const notes = notesInput.value.trim();
    const address = addressInput.value.trim();

    const lines = [
      '¡Hola, Retro Pizza! 🍕 Quiero hacer este pedido:',
      '',
      `• Producto: ${product.name}`,
      `• Cantidad: ${quantity}`,
      `• Modalidad: ${deliveryLabel}`
    ];

    if (delivery === 'domicilio') {
      lines.push(`• Dirección: ${address}`);
    }

    if (notes) {
      lines.push(`• Notas: ${notes}`);
    }

    lines.push(
      '',
      `• Subtotal: ${formatCOP(subtotal)}`,
      `• Domicilio: ${fee > 0 ? formatCOP(fee) : (delivery === 'domicilio' ? 'Gratis' : 'No aplica')}`,
      `• Total estimado: ${formatCOP(total)}`,
      '',
      `• Nombre: ${nameInput.value.trim()}`,
      `• Teléfono: +57 ${normalizePhone()}`,
      '',
      '¡Gracias!'
    );

    const message = lines.join('\n');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  /* ---------- Selección desde las tarjetas y la promoción ---------- */
  document.querySelectorAll('[data-order-product]').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.orderProduct;
      if (!PRODUCTS[productId]) return;

      productSelect.value = productId;
      touched.add('producto');
      setFieldError('producto', '');
      updateSummary();

      const orderSection = document.getElementById('pedido');
      if (orderSection) {
        orderSection.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }

      form.classList.add('is-highlighted');
      window.setTimeout(() => form.classList.remove('is-highlighted'), 1900);

      if (orderAnnouncement) {
        orderAnnouncement.textContent = `${PRODUCTS[productId].name}: producto seleccionado. Completa tus datos para enviar el pedido por WhatsApp.`;
      }

      window.setTimeout(() => {
        nameInput.focus({ preventScroll: true });
      }, prefersReducedMotion() ? 30 : 650);
    });
  });

  /* ---------- Controles de cantidad ---------- */
  form.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => {
      const delta = Number(button.dataset.qty);
      const current = Number(quantityInput.value) || 1;
      const next = Math.min(MAX_QTY, Math.max(1, current + delta));
      quantityInput.value = String(next);
      updateSummary();
      if (touched.has('cantidad')) validateField('cantidad');
    });
  });

  quantityInput.addEventListener('input', () => {
    updateSummary();
    if (touched.has('cantidad') && fieldMap.cantidad.wrapper.classList.contains('has-error')) {
      validateField('cantidad');
    }
  });

  quantityInput.addEventListener('blur', () => {
    const value = Number(quantityInput.value);
    if (Number.isFinite(value) && value !== 0) {
      const rounded = Math.round(value);
      quantityInput.value = String(Math.min(MAX_QTY, Math.max(1, rounded)));
    }
    touched.add('cantidad');
    validateField('cantidad');
    updateSummary();
  });

  /* ---------- Nombre, teléfono y dirección ---------- */
  nameInput.addEventListener('blur', () => {
    nameInput.value = nameInput.value.trim();
    touched.add('nombre');
    validateField('nombre');
  });

  nameInput.addEventListener('input', () => {
    if (fieldMap.nombre.wrapper.classList.contains('has-error')) validateField('nombre');
  });

  phoneInput.addEventListener('blur', () => {
    phoneInput.value = normalizePhone();
    touched.add('telefono');
    validateField('telefono');
  });

  phoneInput.addEventListener('input', () => {
    if (fieldMap.telefono.wrapper.classList.contains('has-error')) validateField('telefono');
  });

  addressInput.addEventListener('blur', () => {
    addressInput.value = addressInput.value.trim();
    touched.add('direccion');
    validateField('direccion');
  });

  addressInput.addEventListener('input', () => {
    if (fieldMap.direccion.wrapper.classList.contains('has-error')) validateField('direccion');
  });

  productSelect.addEventListener('change', () => {
    touched.add('producto');
    validateField('producto');
    updateSummary();
  });

  deliveryRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      touched.add('entrega');
      validateField('entrega');
      syncDeliveryFields();
      updateSummary();
    });
  });

  /* ---------- Envío del pedido ---------- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const validationOrder = ['nombre', 'telefono', 'producto', 'cantidad', 'entrega', 'direccion'];
    touched.add('nombre');
    touched.add('telefono');
    touched.add('producto');
    touched.add('cantidad');
    touched.add('entrega');
    if (getDelivery() === 'domicilio') touched.add('direccion');

    let firstInvalid = null;

    validationOrder.forEach((key) => {
      if (!validateField(key) && !firstInvalid) {
        firstInvalid = fieldMap[key].focusEl || fieldMap[key].control;
      }
    });

    if (firstInvalid) {
      showStatus('error', 'Revisa los campos marcados para continuar con tu pedido.');
      firstInvalid.focus({ preventScroll: false });
      return;
    }

    const url = buildWhatsAppUrl();

    try {
      window.open(url, '_blank', 'noopener,noreferrer');
      showStatus('success', '¡Listo! Abrimos WhatsApp con tu pedido. Si no se abrió una pestaña, usa el enlace de abajo.', url);
    } catch (error) {
      showStatus('success', 'Tu pedido está listo. Usa el enlace de abajo para abrir WhatsApp.', url);
    }
  });

  /* ---------- Estado inicial del resumen ---------- */
  syncDeliveryFields();
  updateSummary();
})();
