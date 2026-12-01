/* COFI — script.js */

const EMAILJS_PUBLIC_KEY = '';
const EMAILJS_SERVICE_ID = '';
const EMAILJS_TEMPLATE_ID = '';

const PLANES = {
  duo: {
    nombre: 'Cofi Dúo',
    dias: '2 días a la semana',
    visitas: '2 por semana',
    bebidas: '8 bebidas al mes',
    precio: '$560',
    beneficios: ['Cada bebida te sale en $70', '1 bebida por visita de hasta $85', 'Elige tus días cada semana', 'Ahorras $80 al mes']
  },
  trio: {
    nombre: 'Cofi Trío',
    dias: '3 días a la semana',
    visitas: '3 por semana',
    bebidas: '12 bebidas al mes',
    precio: '$780',
    beneficios: ['Cada bebida te sale en $65', '1 bebida de la COFI Collection a la semana', '10% en desayunos y postres', 'Regalo en tu cumpleaños', 'Ahorras $180 al mes']
  },
  diario: {
    nombre: 'Cofi Diario',
    dias: '5 días a la semana',
    visitas: '5 por semana',
    bebidas: '20 bebidas al mes',
    precio: '$1,200',
    beneficios: ['Cada bebida te sale en $60', 'COFI Collection incluida todos los días', '15% en desayunos y postres', 'Leche vegetal sin costo', 'Regalo en tu cumpleaños', 'Ahorras $400 al mes']
  }
};

/* Navegación en celular */
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');

if (toggle && links) {
  toggle.addEventListener('click', () => {
    const abierto = links.classList.toggle('abierto');
    toggle.setAttribute('aria-expanded', abierto);
  });
  links.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      links.classList.remove('abierto');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  if (header) header.classList.toggle('con-sombra', window.scrollY > 10);
});

document.querySelectorAll('.anio').forEach((el) => (el.textContent = new Date().getFullYear()));

/* Filtros del menú */
const pestanas = document.querySelectorAll('.pestana[data-filtro]');
const categorias = document.querySelectorAll('.categoria[data-categoria]');

pestanas.forEach((boton) => {
  boton.addEventListener('click', () => {
    const filtro = boton.dataset.filtro;
    pestanas.forEach((p) => p.classList.toggle('activa', p === boton));
    categorias.forEach((cat) => {
      const mostrar = filtro === 'todo' || cat.dataset.categoria === filtro;
      cat.classList.toggle('oculta', !mostrar);
    });
  });
});

/* Suscripción */
const form = document.getElementById('form-suscripcion');

if (form) {
  const radios = form.querySelectorAll('input[name="plan"]');
  const errorTxt = document.getElementById('mensaje-error');
  const btn = document.getElementById('btn-confirmar');

  const planURL = new URLSearchParams(window.location.search).get('plan');
  if (planURL && PLANES[planURL]) {
    form.querySelector(`input[name="plan"][value="${planURL}"]`).checked = true;
  }

  function actualizarResumen() {
    const plan = PLANES[form.plan.value];
    document.getElementById('resumen-nombre').textContent = plan.nombre;
    document.getElementById('resumen-dias').textContent = `${plan.dias} · ${plan.bebidas}`;
    document.getElementById('resumen-precio').textContent = plan.precio;
    const lista = document.getElementById('resumen-beneficios');
    lista.innerHTML = '';
    plan.beneficios.forEach((b) => {
      const li = document.createElement('li');
      li.textContent = b;
      lista.appendChild(li);
    });
  }
  radios.forEach((r) => r.addEventListener('change', actualizarResumen));
  actualizarResumen();

  const correoConfigurado = EMAILJS_PUBLIC_KEY && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && window.emailjs;
  if (correoConfigurado) {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorTxt.textContent = '';

    const nombre = form.nombre.value.trim();
    const correo = form.correo.value.trim();
    if (!nombre) return mostrarError('Escribe tu nombre.', form.nombre);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return mostrarError('Escribe un correo válido.', form.correo);
    if (!form.terminos.checked) return mostrarError('Acepta los términos para continuar.', form.terminos);

    const plan = PLANES[form.plan.value];
    const miembro = 'COFI-' + String(Date.now()).slice(-6);
    const cobro = new Date();
    cobro.setMonth(cobro.getMonth() + 1);
    const fechaCobro = cobro.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
    const qrURL = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=' + encodeURIComponent(miembro);

    const datos = {
      to_name: nombre.split(' ')[0],
      to_email: correo,
      plan: plan.nombre,
      dias: plan.dias,
      visitas: plan.visitas,
      precio: plan.precio,
      telefono: form.telefono.value.trim() || '—',
      cumple: form.cumple.value || '—',
      bebida: form.bebida.value,
      leche: form.leche.value,
      pago: form.pago.value,
      miembro: miembro,
      fecha_cobro: fechaCobro,
      qr_url: qrURL
    };

    btn.disabled = true;
    btn.textContent = 'Enviando…';

    try {
      if (correoConfigurado) {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, datos);
      }
      mostrarConfirmacion(datos);
    } catch (err) {
      console.error(err);
      mostrarError('No pudimos enviar el correo. Revisa tu conexión e inténtalo de nuevo.');
      btn.disabled = false;
      btn.textContent = 'Confirmar suscripción';
    }
  });

  function mostrarError(texto, campo) {
    errorTxt.textContent = texto;
    if (campo) campo.focus();
  }

  function mostrarConfirmacion(d) {
    document.getElementById('conf-plan').textContent = d.plan;
    document.getElementById('conf-plan-2').textContent = d.plan;
    document.getElementById('conf-nombre').textContent = d.to_name;
    document.getElementById('conf-correo').textContent = d.to_email;
    document.getElementById('conf-dias').textContent = d.visitas;
    document.getElementById('conf-cobro').textContent = d.fecha_cobro;
    document.getElementById('conf-miembro').textContent = d.miembro;
    document.getElementById('conf-qr').src = d.qr_url;

    document.getElementById('paso-formulario').hidden = true;
    document.getElementById('paso-confirmacion').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
