// L'Hostalet · landing
(function () {
  document.documentElement.classList.add('js');

  // Horario: [día (0 = domingo)] → tramos en minutos
  var H = {
    0: [[480, 1020]],
    1: [],
    2: [[480, 1020]],
    3: [[480, 1020]],
    4: [[480, 1020]],
    5: [[480, 1020], [1200, 1410]],
    6: [[480, 1020], [1200, 1410]]
  };
  var fmt = function (m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
  var ahora = new Date();
  var dia = ahora.getDay();
  var min = ahora.getHours() * 60 + ahora.getMinutes();
  var texto, abierto = false;
  var tramo = H[dia].find(function (t) { return min >= t[0] && min < t[1]; });
  if (tramo) {
    abierto = true;
    texto = 'Abierto ahora · hasta las ' + fmt(tramo[1]);
  } else {
    var luego = H[dia].find(function (t) { return min < t[0]; });
    if (luego) texto = 'Cerrado ahora · abrimos a las ' + fmt(luego[0]);
    else {
      var nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
      for (var i = 1; i <= 7; i++) {
        var d = (dia + i) % 7;
        if (H[d].length) { texto = 'Cerrado ahora · abrimos ' + (i === 1 ? 'mañana' : nombres[d]) + ' a las ' + fmt(H[d][0][0]); break; }
      }
    }
  }
  document.querySelectorAll('[data-estado]').forEach(function (el) {
    el.textContent = texto;
    el.classList.add('estado', abierto ? 'abierto' : 'cerrado');
  });
  var fila = document.querySelector('.horario tr[data-dia="' + dia + '"]');
  if (fila) fila.classList.add('hoy');

  // Cabecera sólida y botón fijo de llamada al bajar
  var cab = document.getElementById('cabecera');
  var fijo = document.querySelector('.llamar-fijo');
  var alScroll = function () {
    var y = window.scrollY;
    cab.classList.toggle('solida', y > 40);
    if (fijo) fijo.classList.toggle('visible', y > window.innerHeight * 0.6);
  };
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  // Aparición al entrar en pantalla
  var els = document.querySelectorAll('.aparece');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('dentro'); });
  }

  // Visor de la galería
  var visor = document.getElementById('visor');
  var botones = Array.prototype.slice.call(document.querySelectorAll('[data-galeria] [data-src]'));
  if (!visor || !botones.length || typeof visor.showModal !== 'function') return;
  var img = visor.querySelector('img');
  var actual = 0;
  var mostrar = function (i) {
    actual = (i + botones.length) % botones.length;
    var b = botones[actual];
    img.src = b.getAttribute('data-src');
    img.alt = b.querySelector('img').alt;
  };
  botones.forEach(function (b, i) {
    b.setAttribute('aria-label', 'Ampliar foto: ' + b.querySelector('img').alt);
    b.addEventListener('click', function () { mostrar(i); visor.showModal(); });
  });
  visor.querySelector('[data-cerrar]').addEventListener('click', function () { visor.close(); });
  visor.querySelector('[data-ant]').addEventListener('click', function () { mostrar(actual - 1); });
  visor.querySelector('[data-sig]').addEventListener('click', function () { mostrar(actual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
})();
