// Para Jazz 🍇 — las doce uvas con Mapache Mapachoso
// Flujo: portada → bienvenida → servir las uvas → 12 campanadas → medianoche → carta
(function () {
  'use strict';

  var DESEOS = [
    'Que te rías tanto que te duela la panza.',
    'Que tengas salud, tú y toda la gente que amas.',
    'Que se te abran puertas que hoy ni te imaginas.',
    'Que nunca dudes de lo inteligente y valiente que eres.',
    '¡Era porque dejes de estar tan apestosa!',
    'Que conozcas ese lugar con el que siempre has soñado.',
    'Que tengas la mejor y la más mapachosa salud que pueda haber, pues eres muy fuerte y te la mereces.',
    'Que los días difíciles sean cortos y los abrazos, largos.',
    'Que comas delicioso y siempre haya mucho postre… para que nos invites a mí, Mapache, y a Marcus.',
    'Que te atrevas a eso que hoy te da un poquito de miedo.',
    'Que sientas, todos los días, lo mucho que te quieren.',
    'Y el deseo de este mapache: que haya muchas más aventuras contigo.'
  ];
  var COMENTARIOS = {
    3: '¡Ñam! Está dulce',
    6: 'Vamos a la mitad, no se me raje',
    9: 'Creo que ya me aprieta el moño…',
    11: '¡La última, señorita Jazz!'
  };
  // Broma del deseo 5: primero sale esto, el mapache se corrige y luego aparece DESEOS[4]
  var BROMA = { n: 5, texto: 'Porque Marcus y tú se casen este 2027…', perdon: '¡Ay, ay, no! Perdón… ¡ese no era!', risa: '¡Jajajaja!' };
  var IMAN = 90;          // px: a esta distancia o menos, la uva cuenta
  var MIN_TACTIL = 48;    // px: área táctil mínima de cada uva

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var app = $('#app'), mapache = $('#mapache'), svgMap = $('#mapache-svg'), headG = $('#head');
  var table = $('#table'), vine = $('#vine'), glassB = $('#glass-back'), glassF = $('#glass-front');
  var clock = $('#clock'), envelope = $('#envelope'), bubble = $('#bubble'), wish = $('#wish');
  var letterScene = $('#scene-5');

  /* =========================================================
     1. TEMPORIZADORES de la escena (se cancelan al cambiar)
     ========================================================= */
  var timers = [];
  function later(fn, ms) { var id = setTimeout(fn, reduce ? Math.min(ms, 900) * 0.7 : ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* =========================================================
     2. DISTRIBUCIÓN: todo se calcula a partir de la pantalla real
     ========================================================= */
  var VB = { x: -40, y: -30, w: 350, h: 250 };   // viewBox del mapache
  var MESA_U = 168;                              // altura (en unidades del SVG) donde lo corta la mesa
  var view = '0', L = {}, W = 0, H = 0, S = { t: 0, r: 0, b: 0, l: 0 }, G = 38, HIT = 48;

  var probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  body.appendChild(probe);

  function measure() {
    W = app.clientWidth; H = app.clientHeight;
    var c = getComputedStyle(probe);
    S = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 };
    G = Math.round(clamp(Math.min(W * 0.1, H * 0.06), 24, 52));
    HIT = Math.max(MIN_TACTIL, G);
  }
  function wide() { return W > H * 1.05 && W >= 540; }

  // rectángulo del mapache: cx = centro de la cabeza (x=100), y = pantalla en la unidad u
  function mapRect(cx, y, u, s) { return { x: cx - (100 - VB.x) * s, y: y - (u - VB.y) * s, w: VB.w * s, h: VB.h * s, s: s }; }
  function clockRect(cx, cy, d) { var u = d / 200; return { x: cx - 140 * u, y: cy - 210 * u, w: 280 * u, h: 1300 * u, cx: cx, cy: cy, d: d }; }

  // pantallas anchas: el reloj va a la izquierda y completo por encima del barandal
  function wideClock(cx, tableY) { var base = tableY - 100, d = Math.min(H * 0.4, W * 0.22, (base - S.t - 8) * 0.8); return clockRect(cx, base - d * 0.74, d); }

  function compute(v) {
    var o = {}, top = S.t + 10, bot = H - S.b, w = wide();
    var btnTop = bot - 18 - 52;          // borde superior de los botones de abajo
    var s, hat, floor, cardB;
    if (v === '0') {
      var r = $('#cover-clock').getBoundingClientRect(), d0 = r.height / 1.8;
      o.clock = clockRect(r.left + r.width / 2, r.top + d0 * 1.05, d0);
      floor = bot - 60;
      s = 1; o.map = mapRect(-400, floor, 186, s);
    } else if (v === '1') {
      floor = btnTop - 26;
      if (w) {
        s = Math.min(2.5, (floor - top - 100) / 200);
        o.clock = clockRect(W * 0.19, H * 0.36, Math.min(H * 0.36, W * 0.22));
      } else {
        var d1 = clamp(H * 0.18, 84, W * 0.42);
        s = Math.min(W / 294, (floor - (top + d1 + 128)) / 200);
        o.clock = clockRect(W / 2, top + d1 / 2, d1);
      }
      o.map = mapRect(W / 2 - 31 * s, floor, 186, s);
      o.bubble = { x: W / 2, bottom: floor - 200 * s - 14, max: Math.min(W - 36, 430), tail: 'down', tx: W / 2 - 31 * s };
    } else if (v === '2' || v === '2b') {
      var bunch = 5 * G, headH = 62;
      if (w) {
        o.head = top + 10;
        hat = o.head + headH + 10;
        o.clock = clockRect(W * 0.15, H * 0.36, Math.min(H * 0.36, W * 0.2));
      } else {
        var d2 = clamp(H * 0.13, 60, W * 0.34);
        o.clock = clockRect(W / 2, top + d2 / 2, d2);
        o.head = top + d2 * 1.24 + 2;
        hat = o.head + headH + 8;
      }
      s = Math.min(W / 300, 2.3, (bot - 16 - bunch - 14 - hat) / 180);
      // si sobra altura, se reparte para que la mesa no quede pegada arriba
      var spare = Math.max(0, btnTop - 10 - (hat + 180 * s + 14 + bunch));
      hat += spare * 0.3; if (!w) { o.head += spare * 0.18; o.clock = clockRect(W / 2, top + d2 / 2 + spare * 0.07, d2); }
      o.map = mapRect(W / 2 - (w ? 0 : 29 * s), hat + 180 * s, MESA_U, s);
      o.tableY = hat + 180 * s;
      var base = o.tableY + 14 + bunch, gap = Math.min(W * 0.245, 150, 3.6 * G);
      o.vine = { cx: W / 2 - gap - G * 0.1, cy: base - 2 * G };
      o.glass = { cx: W / 2 + gap, y: base - 0.1 * G };
      if (v === '2b') o.glass = { cx: W / 2, y: Math.min(base, btnTop - 12) };
      if (w) o.clock = wideClock(W * 0.15, o.tableY);
      o.bubble = { x: W / 2, bottom: hat - 8, max: Math.min(W - 36, 420), tail: 'down', tx: o.map.x + 140 * s };
    } else if (v === '3') {
      if (w) {
        hat = Math.max(top + 54, H * 0.16);
        s = Math.min(2.15, (bot - hat - Math.max(96, 2.2 * G)) / 180);
        o.clock = wideClock(W * 0.16, hat + 180 * s);
        o.map = mapRect(W / 2 - 45 * s, hat + 180 * s, MESA_U, s);
        var cw = clamp(W * 0.27, 210, 380);
        o.card = { x: W - S.r - 24 - cw, y: H * 0.27 - 80, w: cw, h: 160 };
        o.glass = { cx: o.map.x + 140 * s + 78 * s + 2.5 * G, y: Math.min(hat + 180 * s + 1.7 * G, btnTop - 8) };
        o.bubble = { x: o.map.x + 140 * s, bottom: hat - 8, max: 420, tail: 'down', tx: o.map.x + 140 * s };
      } else {
        s = Math.min(W / 300, 2.2);
        var pad = 74 + 0.8 * G, card = clamp(H * 0.15, 92, 128);
        // el reloj se queda con lo que sobra, hasta la mitad del ancho
        var d3 = clamp(H - S.b - top - card - 20 - 180 * s - pad, H * 0.2, Math.min(W * 0.5, H * 0.24));
        s = Math.min(s, (bot - top - d3 - card - 20 - pad) / 180);
        var sp = Math.max(0, bot - (top + d3 + 10 + card + 10 + 180 * s + pad));
        top += sp * 0.16;
        o.clock = clockRect(W / 2, top + d3 / 2, d3);
        o.card = { x: 14 + S.l, y: top + d3 + 9 + sp * 0.2, w: W - 28 - S.l - S.r, h: card };
        if (o.card.w > 560) { o.card.x = (W - 560) / 2; o.card.w = 560; }
        cardB = o.card.y + card;
        hat = cardB + 9 + sp * 0.26;
        var cx = Math.max(10 + 86 * s, W / 2 - 62 * s);
        o.map = mapRect(cx, hat + 180 * s, MESA_U, s);
        o.glass = { cx: Math.min(W - 8 - 2.4 * G, cx + 84 * s + 2.4 * G), y: Math.min(hat + 180 * s + 2.1 * G, btnTop - 8) };
        var bx = cx + 44 * s;
        o.bubble = { x0: bx, y1: hat + 11 * s - 8, y0: cardB + 5, max: Math.min(W - 8 - bx, 200), tail: 'left' };
      }
      o.tableY = hat + 180 * s;
    } else { // 4, 4b, 5
      floor = bot - 74;
      var th = clamp(W * 0.16, 56, 120), low = w && H < 480;   // teléfono acostado: el globo va a un lado
      if (w) {
        o.title = top + Math.min(46, H * 0.05);
        o.clock = clockRect(W * 0.17, H * 0.42, Math.min(H * 0.42, W * 0.24));
        s = Math.min(2.5, (floor - (o.title + (low ? 58 : th + 74))) / 200);
      } else {
        var d4 = clamp(H * 0.19, 90, W * 0.5);
        s = Math.min(W / 294, (floor - (top + d4 * 1.22 + th + 74)) / 200);
        var sp4 = Math.max(0, floor - 200 * s - (top + d4 * 1.22 + th + 82));
        d4 = Math.min(W * 0.5, d4 + sp4 * 0.35);
        o.clock = clockRect(W / 2, top + d4 / 2, d4);
        o.title = top + d4 * 1.22 + 2 + sp4 * 0.12;
      }
      o.map = mapRect(W / 2 - 31 * s, floor, 186, s);
      o.bubble = { x: W / 2, bottom: floor - 200 * s - 4, max: Math.min(W - 36, 420), tail: 'down', tx: W / 2 - 31 * s };
      if (low) o.bubble = { x0: W / 2 + 52 * s, y0: o.title + 58, y1: floor - 145 * s, max: 260, tail: 'left' };
      var ew = v === '5' ? Math.min(W * 0.76, 400) : 100 * s, eh = ew * 124 / 180;
      o.env = v === '5' ? { x: (W - ew) / 2, y: H * 0.54 - eh / 2, w: ew, h: eh } : { x: W / 2 - 31 * s - ew / 2, y: floor - 57 * s, w: ew, h: eh };
    }
    o.floor = floor || (bot - 96);
    if (o.map) o.mapH = 180 * o.map.s;
    return o;
  }

  // Coloca un elemento con left/top/width/height y anima el cambio con transform (FLIP).
  // En reposo no queda ningún transform: así getScreenCTM es exacto en Safari.
  function place(el, r, dur, ease, from) {
    var o = from || el._r;
    el.style.transition = 'none';
    el.style.left = r.x.toFixed(2) + 'px'; el.style.top = r.y.toFixed(2) + 'px';
    el.style.width = r.w.toFixed(2) + 'px'; el.style.height = r.h.toFixed(2) + 'px';
    el._r = r;
    if (dur && o && !reduce) {
      el.style.transform = 'translate3d(' + (o.x - r.x).toFixed(2) + 'px,' + (o.y - r.y).toFixed(2) + 'px,0) scale(' + ((o.w || r.w) / r.w).toFixed(4) + ')';
      el.getBoundingClientRect();   // fuerza el recálculo (los SVG no tienen offsetWidth)
      el.style.transition = 'transform ' + dur + 's ' + (ease || 'cubic-bezier(.45,.05,.25,1)') + ', opacity .6s ease';
    } else el.style.transition = 'opacity .6s ease';
    el.style.transform = 'none';
  }

  /* --- mesa --- */
  function tableRect(o) { var w = Math.min(W * 1.02, 13.5 * G + 60, 720); return { x: (W - w) / 2, y: (o.tableY === undefined ? H + 40 : o.tableY - 9), w: w, h: Math.max(200, H * 0.62) }; }
  function drawTable(w, h) {
    var D = Math.round(5 * G + 48), a = w * 0.075, p = '';
    table.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var front = 'M ' + w + ',' + (D - 26) + ' Q ' + w + ',' + D + ' ' + w * 0.94 + ',' + (D + 4) + ' Q ' + w / 2 + ',' + (D + 26) + ' ' + w * 0.06 + ',' + (D + 4) + ' Q 0,' + D + ' 0,' + (D - 26);
    var topD = 'M ' + a + ',14 Q ' + w / 2 + ',0 ' + (w - a) + ',14 Q ' + (w - a * 0.62) + ',16 ' + (w - a * 0.5) + ',34 L ' + w + ',' + (D - 26) + ' ' + front.slice(front.indexOf('Q')) + ' L ' + a * 0.5 + ',34 Q ' + a * 0.62 + ',16 ' + a + ',14 Z';
    $('#table-top').setAttribute('d', topD);
    $('#table-light').setAttribute('d', topD);
    $('#table-trim').setAttribute('d', front);
    $('#table-trim2').setAttribute('d', 'M ' + (w * 0.975) + ',' + (D - 30) + ' Q ' + w * 0.97 + ',' + (D - 9) + ' ' + w * 0.92 + ',' + (D - 5) + ' Q ' + w / 2 + ',' + (D + 16) + ' ' + w * 0.08 + ',' + (D - 5) + ' Q ' + w * 0.03 + ',' + (D - 9) + ' ' + w * 0.025 + ',' + (D - 30));
    $('#table-drop').setAttribute('d', 'M 0,' + (D - 26) + ' L ' + w + ',' + (D - 26) + ' L ' + (w - 5) + ',' + h + ' L 5,' + h + ' Z');
    for (var i = 1; i < 9; i++) { var x = w * i / 9, y = D + 16 + 12 * Math.sin(Math.PI * i / 9); p += 'M ' + x.toFixed(1) + ',' + y.toFixed(1) + ' Q ' + (x + (i % 2 ? 9 : -9)).toFixed(1) + ',' + (y + 60).toFixed(1) + ' ' + (x + (i % 2 ? 3 : -3)).toFixed(1) + ',' + h + ' '; }
    $('#table-folds').setAttribute('d', p);
  }

  function glassRect(g) { return { x: g.cx - 2.4 * G, y: g.y - 4.8 * G, w: 4.8 * G, h: 5 * G }; }
  function vineRect(v) { return { x: v.cx - 2.4 * G, y: v.cy - 3 * G, w: 4.8 * G, h: 5.2 * G }; }

  // Pasa a otra vista y coloca todo. dur=0: sin animación.
  function layout(v, dur, ease) {
    view = v; L = compute(v);
    var d = dur || 0;
    document.documentElement.style.setProperty('--floor', Math.max(40, H - L.floor + 14 * (L.map ? Math.min(L.map.s, 1.6) : 1)) + 'px');
    if (v === '2' || v === '2b' || v === '3') {
      // con mesa, el barandal queda a la altura del mapache
      document.documentElement.style.setProperty('--floor', Math.max(40, H - L.tableY + 6) + 'px');
    }
    place(clock, L.clock, d, ease);
    if (v !== '0') place(mapache, L.map, d, ease);
    var tr = tableRect(L); drawTable(tr.w, tr.h); place(table, tr, d, ease);
    if (L.vine) place(vine, vineRect(L.vine), d, ease);
    if (L.glass) {
      place(glassB, glassRect(L.glass), d, ease); place(glassF, glassRect(L.glass), d, ease);
      grapes.forEach(function (g) { if (g.state === 'glass' || g.state === 'bunch') moveHome(g, d, ease); });
    }
    if (L.env) place(envelope, L.env, d, ease);
    if (L.head !== undefined) $('#serve-head').style.top = L.head + 'px';
    if (L.title !== undefined) $('#finale-title').style.top = L.title + 'px';
    if (L.card) [$('#wish-zone'), $('#feed-hint')].forEach(function (e) { e.style.left = L.card.x + 'px'; e.style.top = L.card.y + 'px'; e.style.width = L.card.w + 'px'; e.style.height = L.card.h + 'px'; });
    placeStars();
    if (bubble.classList.contains('is-shown')) placeBubble();
  }

  /* =========================================================
     3. ESCENOGRAFÍA (se genera una vez)
     ========================================================= */
  (function scenery() {
    var seed = 20270101;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var i, h = '', box = $('#tiny-stars');
    for (i = 0; i < 46; i++) h += '<i style="left:' + (rnd() * 100).toFixed(1) + '%;top:' + (Math.pow(rnd(), 1.4) * 62).toFixed(1) + '%;--s:' + (1 + rnd() * 1.7).toFixed(1) + 'px;--t:' + (2 + rnd() * 4).toFixed(1) + 's;--d:-' + (rnd() * 5).toFixed(1) + 's"></i>';
    box.innerHTML = h;
    var cols = ['rgba(244,200,110,.8)', 'rgba(255,226,170,.75)', 'rgba(232,160,90,.75)', 'rgba(150,170,240,.6)'];
    function bokeh(sel, n, y0, y1, s0, s1, o) {
      var t = '';
      for (var k = 0; k < n; k++) t += '<i style="left:' + ((k + rnd()) / n * 100).toFixed(1) + '%;top:' + (y0 + rnd() * (y1 - y0)).toFixed(1) + '%;--s:' + (s0 + rnd() * (s1 - s0)).toFixed(0) + 'px;--c:' + cols[(rnd() * 4) | 0] + ';--o:' + (o * (0.5 + rnd() * 0.5)).toFixed(2) + ';--t:' + (2.5 + rnd() * 4).toFixed(1) + 's;--d:-' + (rnd() * 6).toFixed(1) + 's"></i>';
      $(sel).innerHTML = t;
    }
    bokeh('#bokeh-far', 16, 56, 80, 12, 38, 0.42);
    bokeh('#bokeh-near', 8, 60, 96, 46, 100, 0.13);

    // ciudad: dos planos de edificios y ventanas encendidas
    function skyline(base, min, max, wmin, wmax, color, win) {
      var x = -10, d = 'M -10,420', wd = '';
      while (x < 1610) {
        var bw = wmin + rnd() * (wmax - wmin), bh = min + rnd() * (max - min), t = base - bh, kind = rnd();
        if (kind < 0.18) d += ' L ' + x + ',' + t + ' L ' + (x + bw / 2) + ',' + (t - 26) + ' L ' + (x + bw) + ',' + t;
        else if (kind < 0.34) d += ' L ' + x + ',' + (t + 14) + ' L ' + (x + bw * 0.25) + ',' + (t + 14) + ' L ' + (x + bw * 0.25) + ',' + t + ' L ' + (x + bw * 0.48) + ',' + t + ' L ' + (x + bw * 0.48) + ',' + (t - 34) + ' L ' + (x + bw * 0.52) + ',' + (t - 34) + ' L ' + (x + bw * 0.52) + ',' + t + ' L ' + (x + bw * 0.75) + ',' + t + ' L ' + (x + bw * 0.75) + ',' + (t + 14) + ' L ' + (x + bw) + ',' + (t + 14);
        else if (kind < 0.46) d += ' L ' + x + ',' + t + ' Q ' + (x + bw / 2) + ',' + (t - 40) + ' ' + (x + bw) + ',' + t;
        else d += ' L ' + x + ',' + t + ' L ' + (x + bw) + ',' + t;
        if (win) for (var yy = t + 22; yy < 400; yy += 15) for (var xx = x + 8; xx < x + bw - 9; xx += 12) if (rnd() < 0.24) wd += 'M' + xx.toFixed(0) + ',' + yy.toFixed(0) + 'h5v7h-5z';
        x += bw + (rnd() < 0.3 ? 6 : 0);
      }
      return '<path d="' + d + ' L 1610,420 Z" fill="' + color + '"/>' + (win ? '<path d="' + wd + '" fill="#f2c877" opacity="' + win + '"/>' : '');
    }
    $('#city').innerHTML = skyline(420, 130, 300, 46, 96, '#141d45', 0.28) + skyline(420, 60, 200, 54, 120, '#0a1029', 0.6);

    // carátula: 60 marcas y 12 números apagados
    var tk = '', nm = '';
    for (i = 0; i < 60; i++) tk += '<path d="M 0,-88 V ' + (i % 5 ? -84.5 : -81) + '" transform="rotate(' + i * 6 + ')" stroke="#cda45e" stroke-width="' + (i % 5 ? 0.8 : 1.8) + '" opacity=".75"/>';
    for (i = 1; i <= 12; i++) { var a = i * Math.PI / 6, x = Math.sin(a) * 66, y = -Math.cos(a) * 66; nm += '<g class="cn" data-n="' + i + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="21" fill="url(#g-num)"/><text x="' + x.toFixed(1) + '" y="' + (y + 8.2).toFixed(1) + '">' + i + '</text></g>'; }
    $('#clock-ticks').innerHTML = tk; $('#clock-nums').innerHTML = nm;

    var st = '';
    for (i = 0; i < 12; i++) st += '<svg viewBox="-12 -12 24 24" style="--d:-' + (i * 0.7).toFixed(1) + 's"><use href="#estrella" x="-12" y="-12" width="24" height="24"/></svg>';
    $('#wish-stars').innerHTML = st;
  })();
  var stars = $all('#wish-stars svg'), nums = $all('.cn');

  // minutos que faltan para las doce (admite decimales)
  function setClock(minLeft) {
    $('#hand-m').style.transform = 'rotate(' + (-minLeft * 6) + 'deg)';
    $('#hand-h').style.transform = 'rotate(' + (-minLeft * 0.5) + 'deg)';
  }
  function setLit(n) { nums.forEach(function (e, i) { e.classList.toggle('is-lit', i < n); e.classList.remove('is-new'); }); }

  // las 12 estrellas de los deseos, alrededor del reloj
  function starPos(i) {
    if (wide()) return { x: W * 0.31 + (W * 0.6) * i / 11, y: S.t + 26 + [0, 22, 6, 30, 12, 0, 24, 4, 28, 10, 26, 2][i] * Math.min(1, H / 700) };
    var c = L.clock, r = c.d * 0.6 + 12, left = i % 2 === 0, k = i >> 1;
    var px = [0.42, 0.9, 0.12, 0.6, 0.95, 0.25][k], py = [0.04, 0.24, 0.36, 0.55, 0.74, 0.9][k];
    var y0 = left ? S.t + 22 : S.t + 72, y1 = Math.max(y0 + 60, c.cy + c.d * 0.5);
    var a0 = 14 + S.l, a1 = c.cx - r;
    return { x: left ? a0 + (a1 - a0) * px : W - 14 - S.r - (a1 - a0) * px, y: y0 + (y1 - y0) * py };
  }
  function placeStars() { stars.forEach(function (s, i) { var p = starPos(i); s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; }); }

  /* =========================================================
     4. PERSONAJE Y GLOBO
     ========================================================= */
  var POSES = ['is-laughing', 'is-walking', 'is-bowing', 'is-talking', 'is-offering', 'is-happy', 'is-throwing', 'arms-up', 'is-celebrating', 'is-open-mouth', 'is-chomp', 'is-chewing'];
  function pose(c, on) { mapache.classList.toggle(c, on !== false); }
  function resetPose() { POSES.forEach(function (c) { mapache.classList.remove(c); }); look(null); }
  function talk(ms) { pose('is-talking'); later(function () { pose('is-talking', false); }, ms); }

  // punto del SVG → pantalla, con getScreenCTM (incluye la inclinación de la cabeza)
  function svgPoint(node, x, y) {
    var r = svgMap.getBoundingClientRect();
    var ref = { x: r.left + (x - VB.x) / VB.w * r.width, y: r.top + (y - VB.y) / VB.h * r.height };
    var m = node.getScreenCTM && node.getScreenCTM();
    if (!m) return ref;
    var p = { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
    // red de seguridad: algún WebKit antiguo ignora transforms de los ancestros
    return Math.hypot(p.x - ref.x, p.y - ref.y) > 0.16 * r.width ? ref : p;
  }
  function mouth() { return svgPoint(headG, 100, 105); }
  // centro de la abertura de la boca abierta: ahí termina el viaje de la uva
  function bite() { return svgPoint(headG, 100, 112.5); }

  // inclina un poco la cabeza hacia un punto (o la endereza)
  function look(p) {
    var a = 0;
    if (p && L.map) a = clamp((p.x - (L.map.x + 140 * L.map.s)) / (W * 0.42), -1, 1) * 7;
    mapache.style.setProperty('--look', a.toFixed(2) + 'deg');
  }

  function placeBubble() {
    var b = L.bubble; if (!b) return;
    bubble.classList.toggle('bubble--left', b.tail === 'left');
    bubble.style.width = 'max-content'; bubble.style.maxWidth = b.max + 'px';
    // ajusta el globo al ancho real de las líneas ya equilibradas
    var rg = document.createRange(); rg.selectNodeContents($('#bubble-text'));
    var tr = bubble.style.transform; bubble.style.transition = 'none'; bubble.style.transform = 'none';
    var cs = getComputedStyle(bubble), tw = rg.getBoundingClientRect().width;
    bubble.style.width = Math.ceil(tw + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 6) + 'px';
    bubble.style.transform = tr; void bubble.offsetWidth; bubble.style.transition = '';
    var bw = bubble.offsetWidth, bh = bubble.offsetHeight, x, y;
    if (b.tail === 'left') { x = Math.min(b.x0, W - 8 - bw); y = Math.max(b.y0, b.y1 - bh); bubble.style.transformOrigin = '20px 100%'; }
    else {
      x = clamp(b.x - bw / 2, 12, W - 12 - bw); y = Math.max(S.t + 8, b.bottom - bh - 8);
      var tx = clamp(b.tx - x, 26, bw - 26);
      bubble.style.setProperty('--tail-x', tx + 'px'); bubble.style.transformOrigin = tx + 'px 100%';
    }
    bubble.style.left = x + 'px'; bubble.style.top = y + 'px';
  }
  function say(text, ms) { $('#bubble-text').textContent = text; placeBubble(); bubble.classList.add('is-shown'); talk(ms || Math.min(2600, 500 + text.length * 32)); }
  function hush() { bubble.classList.remove('is-shown'); }

  /* =========================================================
     5. UVAS: una sola a la vez, arrastrando, tocando o con teclado
     ========================================================= */
  // Racimo: filas de 3, 4, 3 y 2. Vasito: posiciones calculadas simulando
  // cómo caen y ruedan 12 esferas dentro de esta forma (en diámetros de uva).
  var RACIMO = [[-1, -1.2], [0, -1.2], [1, -1.2], [-1.5, -0.33], [-0.5, -0.33], [0.5, -0.33], [1.5, -0.33], [-1, 0.53], [0, 0.53], [1, 0.53], [-0.5, 1.4], [0.5, 1.4]];
  var VASO = [[-0.76, 0.5], [1.36, 0.5], [0.24, 0.5], [-0.26, 1.366], [-1.431, 1.236], [0.8, 1.328], [-0.935, 2.104], [1.479, 2.06], [0.3, 2.195], [-0.375, 2.932], [0.98, 2.927], [-1.528, 2.908]];

  var grapes = [], mode = null, drag = null, locked = false, served = 0, eaten = 0, lastPointer = -1e4, wishShown = 0;

  (function build() {
    var box = $('#grapes');
    for (var i = 0; i < 12; i++) {
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'grape'; el.tabIndex = -1;
      el.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#uva"/></svg>';
      box.appendChild(el);
      var g = { el: el, i: i, state: 'off', slot: -1, x: 0, y: 0, k: 1 };
      grapes.push(g); bind(g);
    }
  })();

  function home(g) {
    if (g.state === 'glass' || g.home === 'glass') { var s = VASO[g.slot]; return { x: L.glass.cx + s[0] * G, y: L.glass.y - (s[1] + 0.02) * G }; }
    var r = RACIMO[g.i]; return { x: L.vine.cx + r[0] * G * 0.98, y: L.vine.cy + r[1] * G * 0.98 };
  }
  function tf(x, y, k) { return 'translate3d(' + (x - HIT / 2).toFixed(2) + 'px,' + (y - HIT / 2).toFixed(2) + 'px,0) scale(' + (k || 1).toFixed(3) + ')'; }
  function setPos(g, x, y, k) { g.x = x; g.y = y; g.k = k || 1; g.el.style.transform = tf(x, y, g.k); }
  function moveHome(g, dur, ease) {
    var p = home(g);
    g.el.style.transition = dur && !reduce ? 'transform ' + dur + 's ' + (ease || 'cubic-bezier(.45,.05,.25,1)') + ', opacity .5s ease' : 'opacity .5s ease';
    setPos(g, p.x, p.y, 1);
  }
  function fixHome(g) { var p = home(g); if (Math.hypot(p.x - g.x, p.y - g.y) > 1) moveHome(g, 0.25); }
  // animación con Web Animations; al terminar deja la posición fija
  function fly(g, frames, ms, easing, done) {
    if (g.anim) { g.anim.onfinish = null; g.anim.cancel(); }
    var last = frames[frames.length - 1];
    g.el.style.transition = 'opacity .3s ease';
    var a = g.el.animate(frames.map(function (f) { var o = { transform: tf(f.x, f.y, f.k) }; if (f.o !== undefined) o.offset = f.o; if (f.e) o.easing = f.e; if (f.a !== undefined) o.opacity = f.a; return o; }), { duration: reduce ? Math.min(ms, 160) : ms, easing: easing || 'linear' });
    g.anim = a; setPos(g, last.x, last.y, last.k);
    a.onfinish = function () { g.anim = null; if (done) done(); };
  }

  function pickable(g) { return !locked && !drag && ((mode === 'serve' && g.state === 'bunch') || (mode === 'feed' && g.state === 'glass')); }
  function refresh() { // quién se puede tomar ahora
    var n = 0, first = true;
    grapes.forEach(function (g) {
      var can = !locked && ((mode === 'serve' && g.state === 'bunch') || (mode === 'feed' && g.state === 'glass'));
      g.el.classList.toggle('can-pick', can);
      g.el.tabIndex = can ? 0 : -1;
      g.el.disabled = !can && !(drag && drag.g === g);
      if (can) { n++; g.el.setAttribute('aria-label', mode === 'serve' ? 'Uva: servir en el vasito' : 'Uva: dársela al mapache'); }
      else g.el.setAttribute('aria-label', 'Uva');
      g.el.classList.toggle('is-hintable', can && first && ((mode === 'serve' && served === 0) || (mode === 'feed' && eaten === 0 && g.slot >= 9)));
      if (g.el.classList.contains('is-hintable')) first = false;
    });
    return n;
  }
  // las áreas táctiles se enciman: gana la uva más cercana al dedo
  function nearest(x, y) {
    var best = null, bd = HIT * 0.8;
    grapes.forEach(function (g) { if (!pickable(g)) return; var d = Math.hypot(g.x - x, g.y - y); if (d < bd) { bd = d; best = g; } });
    return best;
  }

  function bind(g0) {
    var el = g0.el;
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;   // vale cualquier dedo: puede tener otro apoyado al sostener el teléfono
      e.preventDefault(); lastPointer = performance.now();
      if (drag || locked) return;
      var g = nearest(e.clientX, e.clientY); if (!g) return;
      try { g.el.setPointerCapture(e.pointerId); } catch (err) { /* no-op */ }
      grab(g, e);
    });
    // teclado y lectores de pantalla (los toques ya se atendieron arriba)
    el.addEventListener('click', function () {
      if (performance.now() - lastPointer < 600) return;
      if (!pickable(g0)) return;
      g0.key = document.activeElement === el;
      taken(g0); send(g0);
    });
  }

  // El movimiento se escucha en window: aunque falle la captura, nunca se pierde el dedo
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) { release(false); return; }   // se soltó fuera de la ventana
    drag.px = e.clientX; drag.py = e.clientY;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
  });
  window.addEventListener('pointerup', function (e) { if (drag && e.pointerId === drag.id) { drag.px = e.clientX; drag.py = e.clientY; release(false); } });
  window.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) release(true); });
  window.addEventListener('lostpointercapture', function (e) { if (drag && e.pointerId === drag.id && e.target === drag.g.el) release(true); }, true);
  // llamada, bloqueo de pantalla o cambio de app a medio arrastre: la uva regresa
  window.addEventListener('blur', function () { if (drag) release(true); });
  window.addEventListener('pagehide', function () { if (drag) release(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && drag) release(true); });

  function taken() { // se tomó una uva: guarda el deseo anterior como estrella
    Sonido.pluck();
    $('#feed-hint').classList.remove('is-shown');
    if (mode === 'feed') { hush(); storeWish(); }
  }

  function grab(g, e) {
    drag = { g: g, id: e.pointerId, px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, ox: g.x - e.clientX, oy: g.y - e.clientY, moved: 0, t0: performance.now(), near: false, last: 0 };
    g.el.classList.add('is-top', 'is-drag'); g.el.classList.remove('is-hintable');
    g.el.style.transition = 'none';
    taken(g);
    requestAnimationFrame(dragLoop);
  }
  function dragLoop() {
    if (!drag) return;
    var d = drag, g = d.g, t = clamp((performance.now() - d.t0) / 160, 0, 1), e = 1 - (1 - t) * (1 - t);
    // la uva sube un poco para que el dedo no la tape, y crece
    var lift = -(G * 0.5 + 24), tx = d.px + d.ox * (1 - e), ty = d.py + d.oy * (1 - e) + lift * e;
    if (d.moved < 6) { tx = d.px + d.ox; ty = d.py + d.oy - 8 * e; }
    var goal = mode === 'feed' ? bite() : { x: L.glass.cx, y: L.glass.y - 4.7 * G };
    var gd = mode === 'feed' ? Math.min(Math.hypot(tx - goal.x, ty - goal.y), Math.hypot(d.px - goal.x, d.py - goal.y)) : glassDist(tx, ty);
    if (d.moved >= 6 && gd < IMAN) { // el imán la atrae cada vez más
      var pull = mode === 'feed' ? 0.94 * Math.pow(1 - gd / IMAN, 0.45) : 0.45 * Math.pow(1 - gd / IMAN, 0.8);
      tx += (goal.x - tx) * pull; ty += (goal.y - ty) * pull;
    }
    if (mode === 'serve') glow(d.moved >= 6 && gd < IMAN);
    var f = d.moved < 6 ? 1 : 0.6;
    setPos(g, g.x + (tx - g.x) * f, g.y + (ty - g.y) * f, 1 + 0.2 * e);
    look(g);
    if (mode === 'feed') {
      var m = mouth(), near = Math.min(Math.hypot(g.x - m.x, g.y - m.y), Math.hypot(d.px - m.x, d.py - m.y)) < IMAN + 45;
      if (near !== d.near) { d.near = near; pose('is-open-mouth', near); }
    }
    requestAnimationFrame(dragLoop);
  }

  function glow(on) { glassF.classList.toggle('is-near', !!on); }   // el vasito brilla cuando la uva ya cuenta
  function glassDist(x, y) { // distancia al contorno del vaso (0 si está dentro)
    var c = L.glass, dx = Math.max(0, Math.abs(x - c.cx) - 2.1 * G), dy = Math.max(0, (c.y - 4.5 * G) - y, y - c.y);
    return Math.hypot(dx, dy);
  }
  function release(cancelled) {
    var d = drag, g = d.g; drag = null; lastPointer = performance.now(); glow(false);
    g.el.classList.remove('is-drag');
    try { g.el.releasePointerCapture(d.id); } catch (e) { /* no-op */ }
    var ok = false, tap = d.moved < 10, h = home(g);
    if (!cancelled) {
      // posición final aunque el último cuadro no se haya dibujado
      var fx = d.px, fy = d.py - (G * 0.5 + 24);
      if (tap) ok = true;
      else if (mode === 'serve') ok = Math.min(glassDist(fx, fy), glassDist(d.px, d.py)) < IMAN && Math.min(Math.hypot(d.px - h.x, d.py - h.y), Math.hypot(fx - h.x, fy - h.y)) > G * 0.7;
      else { var m = mouth(); ok = Math.min(Math.hypot(fx - m.x, fy - m.y), Math.hypot(d.px - m.x, d.py - m.y)) < IMAN; }
    }
    if (ok) send(g); else comeBack(g);
  }
  function send(g) { if (locked) return; if (mode === 'serve') serve(g); else if (mode === 'feed') feed(g); }

  function comeBack(g) { // regresa suavemente a su lugar
    var h = home(g), was = g.state, D = Math.hypot(g.x - h.x, g.y - h.y);
    g.state = 'fly'; g.home = was; locked = true; look(null); pose('is-open-mouth', false); Sonido.back();
    fly(g, [{ x: g.x, y: g.y, k: g.k }, { x: h.x, y: h.y, k: 1 }], clamp(D * 1.1, 180, 420), 'cubic-bezier(.3,.9,.3,1)', function () {
      g.state = was; g.home = null; g.el.classList.remove('is-top'); locked = false; fixHome(g); refresh();
      if (mode === 'feed' && eaten && !wishShown) showWish(eaten, true);   // su deseo vuelve: aún no tomó otra
    });
  }

  function serve(g) {
    locked = true; g.state = 'fly'; g.slot = served; g.home = 'glass'; refresh();
    var h = home(g), rim = L.glass.y - 4.5 * G - G * 0.75, rx = clamp(h.x, L.glass.cx - 1.4 * G, L.glass.cx + 1.4 * G);
    var D = Math.hypot(g.x - rx, g.y - rim), up = Math.min(g.y, rim) - G * 0.5;
    g.el.classList.add('is-top');
    fly(g, [{ x: g.x, y: g.y, k: g.k, e: 'cubic-bezier(.3,.6,.5,1)' }, { x: (g.x + rx) / 2, y: up, k: 1.08, o: 0.55, e: 'cubic-bezier(.5,0,.8,.6)' }, { x: rx, y: rim, k: 1 }], clamp(D * 1.5, 220, 460), null, function () {
      g.el.classList.remove('is-top');
      var b = G * 0.2;
      setTimeout(function () { if (g.state === 'fly') { Sonido.clink(g.slot); look(null); } }, reduce ? 40 : 190);
      fly(g, [{ x: rx, y: rim, k: 1, e: 'cubic-bezier(.5,0,.9,.55)' }, { x: h.x, y: h.y, k: 1, o: 0.5, e: 'cubic-bezier(.2,.6,.4,1)' }, { x: h.x, y: h.y - b, k: 1, o: 0.74, e: 'cubic-bezier(.6,0,.8,.4)' }, { x: h.x, y: h.y, k: 1 }], 400, null, function () {
        g.state = 'glass'; g.home = null; served++; locked = false; fixHome(g);
        $('#count').textContent = served;
        refresh(); keepFocus(g);
        if (served === 12) allServed();
      });
    });
  }
  function keepFocus(g) { if (!g.key) return; g.key = false; var n = grapes.filter(function (q) { return q.el.classList.contains('can-pick'); })[0]; if (n) n.el.focus(); }

  // al sacar una uva, las de arriba ruedan a ocupar el hueco
  function settle(hole) {
    var next = null, bd = 9;
    grapes.forEach(function (g) {
      if (g.state !== 'glass' || VASO[g.slot][1] < VASO[hole][1] + 0.3) return;
      var d = Math.hypot(VASO[g.slot][0] - VASO[hole][0], VASO[g.slot][1] - VASO[hole][1]);
      if (d < 1.45 && d < bd) { bd = d; next = g; }
    });
    if (!next) return;
    var old = next.slot; next.slot = hole; moveHome(next, 0.28, 'cubic-bezier(.4,0,.7,1.2)');
    settle(old);
  }

  function feed(g) {
    locked = true; g.state = 'fly'; refresh(); pose('is-open-mouth'); look(null);
    var x0 = g.x, y0 = g.y, k0 = g.k, hole = g.slot, m = bite(), D = Math.hypot(x0 - m.x, y0 - m.y);
    var ms = reduce ? 160 : clamp(D * 1.9, 200, 620), arc = D > 60 ? Math.min(G * 1.1, D * 0.3) : 0, t0 = performance.now(), run = playId;
    g.el.classList.add('is-top'); g.el.style.transition = 'none';
    (function step() {
      if (run !== playId || g.state !== 'fly') return;
      var t = clamp((performance.now() - t0) / ms, 0, 1), e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      m = bite();
      // se encoge al final, ya sobre la boca, para caber justo en la abertura
      setPos(g, x0 + (m.x - x0) * e, y0 + (m.y - y0) * e - arc * Math.sin(Math.PI * e), t < 0.6 ? k0 + (1 - k0) * t / 0.6 : 1 - 0.66 * (t - 0.6) / 0.4);
      if (t < 1) { requestAnimationFrame(step); return; }
      g.state = 'eaten'; g.el.classList.remove('is-on', 'is-top'); g.el.style.opacity = '0'; eaten++;
      settle(hole); swallow(eaten); keepFocusLater(g);
    })();
  }
  var focusGrape = null;
  function keepFocusLater(g) { focusGrape = g.key ? g : null; }

  // Ritmo: mordida y campanada a la vez → mastica mientras resuena → respiro → deseo
  function swallow(n) {
    var m = bite(), last = n === 12;
    pose('is-open-mouth', false); pose('is-chomp'); Sonido.crunch();
    later(function () { // la boca se cierra: UNA campanada y un número
      Sonido.bell(last);
      FX.glitter(m.x, m.y, 12, 0.8);
      clock.classList.remove('is-ringing'); void clock.offsetWidth; clock.classList.add('is-ringing');
      nums[n - 1].classList.add('is-lit', 'is-new');
      setClock((12 - n) * 0.25);
    }, 90);
    later(function () { pose('is-chomp', false); pose('is-chewing'); }, 170);
    later(function () { Sonido.nam(); }, 340);
    later(function () { pose('is-chewing', false); }, 1250);
    var wishAt = last ? 2300 : 1500, joke = n === BROMA.n ? 7600 : 0;
    if (joke) {
      later(function () { showWish(n, false, BROMA.texto); }, wishAt);
      later(function () { say(BROMA.perdon, 1500); }, wishAt + 2600);
      later(function () { hush(); }, wishAt + 5000);
      later(function () { showWish(n); }, wishAt + 5300);
      later(function () { say(BROMA.risa, 1); pose('is-laughing'); Sonido.laugh(); }, wishAt + 6100);
      later(function () { pose('is-laughing', false); }, wishAt + 8300);
    } else later(function () { showWish(n); }, wishAt);
    later(function () { // ya puede tomar la siguiente
      locked = false; refresh();
      if (focusGrape) { focusGrape.key = true; keepFocus(focusGrape); focusGrape = null; }
      if (last) allEaten();
    }, wishAt + joke + (last ? 2600 : 350));
    if (COMENTARIOS[n]) later(function () { if (eaten === n && wishShown === n) say(COMENTARIOS[n], 1300); }, wishAt + 900);
  }

  /* =========================================================
     6. DESEOS
     ========================================================= */
  function fillWish(el, text) { el.textContent = text; el.classList.toggle('is-long', text.length > 70); }
  function showWish(n, quiet, text) {
    wishShown = n;
    $('#wish-num').textContent = n; fillWish($('#wish-text'), text || DESEOS[n - 1]);
    wish.classList.remove('is-leaving', 'is-shown'); void wish.offsetWidth; wish.classList.add('is-shown');
    if (!quiet) Sonido.shine();
  }
  // el deseo vuela al cielo y queda como estrellita
  function storeWish() {
    var n = wishShown; if (!n) return;
    wishShown = 0;
    var r = wish.getBoundingClientRect();
    wish.classList.remove('is-shown'); wish.classList.add('is-leaving');
    if (stars[n - 1].classList.contains('is-lit') || stars[n - 1]._busy) return;
    var p = starPos(n - 1), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    s.setAttribute('viewBox', '-12 -12 24 24'); s.setAttribute('class', 'fly-star'); s.innerHTML = '<use href="#estrella" x="-12" y="-12" width="24" height="24"/>';
    body.appendChild(s); stars[n - 1]._busy = true;
    var a = s.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)', opacity: 0 },
      { transform: 'translate(' + x0 + 'px,' + (y0 - 12) + 'px) scale(1.7) rotate(60deg)', opacity: 1, offset: 0.25 },
      { transform: 'translate(' + p.x + 'px,' + p.y + 'px) scale(1) rotate(180deg)', opacity: 1 }
    ], { duration: reduce ? 200 : 900, easing: 'cubic-bezier(.45,.05,.35,1)' });
    var run = playId;
    a.onfinish = function () {
      s.remove(); stars[n - 1]._busy = false; if (run !== playId) return;
      stars[n - 1].classList.add('is-lit'); Sonido.star(); FX.glitter(p.x, p.y, 7, 0.45);
    };
  }

  /* =========================================================
     7. ESCENAS
     ========================================================= */
  var scenes = [0, 1, 2, 3, 4, 5].map(function (i) { return $('#scene-' + i); });
  var current = 0, playId = 0;

  function showScene(i) {
    clearTimers(); hush(); current = i;
    scenes.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    body.setAttribute('data-scene', String(i));
    $all('.btn-next').forEach(function (b) { b.classList.remove('is-shown'); });
    resetPose();
  }
  function showBtn(id) { $(id).classList.add('is-shown'); }
  function props(on) { [table, glassB, glassF].forEach(function (e) { e.classList.toggle('is-on', on); }); }

  function scene0() {
    playId++;
    showScene(0);
    FX.clear(); Fuegos.clear(); Sonido.stopLetter(0.8); Sonido.stopParty(0.8);
    mode = null; drag = null; locked = false; served = eaten = 0; wishShown = 0;
    grapes.forEach(function (g) { if (g.anim) { g.anim.onfinish = null; g.anim.cancel(); g.anim = null; } g.state = 'off'; g.slot = -1; g.home = null; g.key = false; g.el.className = 'grape'; });
    refresh(); props(false); vine.classList.remove('is-on');
    stars.forEach(function (s) { s.classList.remove('is-lit'); s._busy = false; });
    $all('.fly-star').forEach(function (s) { s.remove(); });
    wish.classList.remove('is-shown', 'is-leaving'); $('#count').textContent = '0';
    $('#feed-hint').classList.remove('is-shown'); $('#serve-head').classList.remove('is-off');
    $('#finale-title').classList.remove('is-writing'); $('#env-hint').classList.remove('is-shown');
    envelope.className = 'envelope'; envelope.tabIndex = -1;
    $('#letter').classList.remove('is-in'); $all('.lp').forEach(function (p) { p.classList.remove('is-in'); });
    $('#letter-actions').classList.remove('is-shown'); $('#letter-more').classList.remove('is-shown'); letterScene.scrollTop = 0;
    body.classList.remove('mapache-on', 'is-midnight'); $('#flash').classList.remove('is-on');
    setLit(0); setClock(6);
    layout('0', 0);
    FX.setAmbient(true);
  }

  // ---------- Escena 1: bienvenida ----------
  function scene1() {
    showScene(1); layout('1', 0.9); Sonido.startParty();
    var t = L.map;
    place(mapache, t, 0);
    if (!reduce) {
      place(mapache, t, 0, null); mapache.style.transform = 'translate3d(' + (-t.x - t.w) + 'px,0,0)';
    }
    void mapache.offsetWidth; body.classList.add('mapache-on');
    later(function () { pose('is-walking'); place(mapache, t, 2.5, 'cubic-bezier(.35,.15,.4,1)', { x: -t.w, y: t.y, w: t.w }); }, 500);
    later(function () { pose('is-walking', false); }, 2950);
    later(function () { pose('is-bowing'); }, 3150);
    later(function () { pose('is-bowing', false); say('Buenas noches, señorita Jazz. Ya casi es Año Nuevo… ¿me ayuda con mis uvas?'); }, 5600);
    later(function () { showBtn('#btn-yes'); }, 7000);
  }

  // ---------- Escena 2: servir ----------
  function scene2() {
    showScene(2); body.classList.add('mapache-on');
    mode = null; served = 0; $('#count').textContent = '0'; $('#serve-head').classList.remove('is-off');
    grapes.forEach(function (g) { g.state = 'bunch'; g.slot = -1; });
    // la mesa entra desde abajo con el racimo y el vasito
    var target = compute('2'), off = H - target.tableY + 60;
    layout('2', 0.9);
    [[table, tableRect(L)], [vine, vineRect(L.vine)], [glassB, glassRect(L.glass)], [glassF, glassRect(L.glass)]].forEach(function (p) {
      p[0].classList.add('is-on'); place(p[0], p[1], 0.9, null, { x: p[1].x, y: p[1].y + off, w: p[1].w });
    });
    grapes.forEach(function (g) {
      var h = home(g); g.el.style.opacity = ''; g.el.style.transition = 'none'; setPos(g, h.x, h.y + (reduce ? 0 : off), 1); g.el.classList.add('is-on'); void g.el.offsetWidth; moveHome(g, 0.9);
    });
    later(function () { mode = 'serve'; locked = false; refresh(); }, 950);
  }
  function allServed() {
    mode = null; refresh(); $('#serve-head').classList.add('is-off'); vine.classList.remove('is-on');
    later(function () { layout('2b', 0.8); pose('is-happy'); }, 350);
    later(function () { pose('is-happy', false); say('¡Listo! Ahora sí… que suenen las campanas'); }, 1300);
    later(function () { showBtn('#btn-bells'); }, 2300);
  }

  // ---------- Escena 3: campanadas ----------
  function scene3() {
    showScene(3); body.classList.add('mapache-on'); props(true); vine.classList.remove('is-on');
    eaten = 0; mode = null; wishShown = 0; wish.classList.remove('is-shown', 'is-leaving');
    setLit(0); setClock(3);
    layout('3', 1);
    later(function () { $('#feed-hint').classList.add('is-shown'); }, 800);
    later(function () { mode = 'feed'; locked = false; refresh(); }, 1050);
  }
  function allEaten() {
    mode = null; refresh();
    [glassB, glassF].forEach(function (e) { e.classList.remove('is-on'); });
    showBtn('#btn-midnight');
  }

  // ---------- Escena 4: medianoche ----------
  function scene4() {
    storeWish();
    showScene(4); body.classList.add('mapache-on'); body.classList.remove('is-midnight'); mode = null; refresh();
    grapes.forEach(function (g) { g.el.classList.remove('is-on'); });
    [glassB, glassF].forEach(function (e) { e.classList.remove('is-on'); });
    layout('4', 1.1);
    envelope.className = 'envelope';
    setLit(12); Sonido.hushParty();
    later(function () { // ¡las doce!
      setClock(0); Sonido.bell(true); Sonido.cheer();
      clock.classList.remove('is-ringing'); void clock.offsetWidth; clock.classList.add('is-ringing');
      body.classList.add('is-midnight'); $('#flash').classList.remove('is-on'); void $('#flash').offsetWidth; $('#flash').classList.add('is-on');
      (wide() ? [[0.4, 0.2], [0.8, 0.24], [0.6, 0.12], [0.34, 0.38], [0.9, 0.4]] : [[0.13, 0.2], [0.87, 0.24], [0.2, 0.1], [0.1, 0.4], [0.9, 0.42]]).forEach(function (p, i) { later(function () { Fuegos.launch(W * p[0], H * p[1]); }, i * 170); });
      Fuegos.set(2.4);
    }, 900);
    later(function () { pose('is-throwing'); Sonido.whoosh(); }, 1900);
    later(function () { FX.cannons(150); FX.rain(170, 7); }, 2700);
    later(function () { $('#finale-title').classList.add('is-writing'); Sonido.shine(); (wide() ? [0.36, 0.6, 0.85] : [0.1, 0.18, 0.88]).forEach(function (x) { Fuegos.launch(W * x, H * rand(0.08, 0.24)); }); }, 3200);
    later(function () { pose('is-throwing', false); pose('arms-up'); pose('is-happy'); pose('is-celebrating'); }, 5500);
    later(function () { ['arms-up', 'is-happy', 'is-celebrating'].forEach(function (c) { pose(c, false); }); }, 8300);
    later(function () { // saca el sobre
      Fuegos.set(0.6); pose('is-offering'); Sonido.paper();
      var e = L.env, k = 0.15;
      place(envelope, e, 0.9, 'cubic-bezier(.34,1.4,.5,1)', { x: e.x + e.w * (1 - k) / 2, y: e.y - e.h * 0.25, w: e.w * k });
      envelope.classList.add('is-on');
    }, 9300);
    later(function () { say('Marcus me pidió que le entregara esto'); }, 10200);
    later(function () { envelope.classList.add('is-ready'); envelope.tabIndex = 0; $('#env-hint').classList.add('is-shown'); }, 11200);
  }

  // ---------- Escena 5: la carta ----------
  function scene5() {
    showScene(5); body.classList.add('is-midnight'); body.classList.remove('mapache-on');
    [table].forEach(function (e) { e.classList.remove('is-on'); });
    envelope.classList.remove('is-ready'); envelope.classList.add('is-on'); envelope.tabIndex = -1;
    setClock(0); setLit(12); FX.setAmbient(false);
    layout('5', 0.9);
    Fuegos.set(0.13, true); FX.clear(); Sonido.stopParty(1.6); Sonido.paper();
    later(function () { envelope.classList.add('is-open'); }, 900);
    later(function () { envelope.classList.add('is-out'); Sonido.paper(); Sonido.startLetter(); }, 2200);
    later(function () { envelope.classList.add('is-gone'); $('#letter').classList.add('is-in'); letterScene.scrollTop = 0; }, 3500);
    later(function () { envelope.classList.remove('is-on'); revealLetter(0); }, 4600);
  }
  // Cada párrafo espera a que se lea el anterior y a estar a la vista
  function revealLetter(i) {
    var ps = $all('.lp'), more = $('#letter-more');
    if (i >= ps.length) { more.classList.remove('is-shown'); later(function () { $('#letter-actions').classList.add('is-shown'); }, 1200); return; }
    var box = ps[i].getBoundingClientRect();
    if (box.top > H - Math.min(90, box.height * 0.6 + 20)) { more.classList.add('is-shown'); timers.push(setTimeout(function () { revealLetter(i); }, 160)); return; }
    more.classList.remove('is-shown');
    ps[i].classList.add('is-in');
    later(function () { revealLetter(i + 1); }, clamp(ps[i].textContent.length * 36, 1700, 6500));
  }

  var runners = [scene0, scene1, scene2, scene3, scene4, scene5];
  function go(i) { runners[i](); }

  /* =========================================================
     8. CONTROLES
     ========================================================= */
  function press(id, fn) { $(id).addEventListener('click', function () { if (this.classList.contains('btn-next') && !this.classList.contains('is-shown')) return; fn(); }); }
  press('#btn-open', function () { if (current !== 0 || cerrado()) return; Sonido.start(); go(1); });
  press('#btn-yes', function () { go(2); });
  press('#btn-bells', function () { go(3); });
  press('#btn-midnight', function () { go(4); });
  envelope.addEventListener('click', function () { if (envelope.classList.contains('is-ready')) go(5); });
  press('#btn-replay', function () { go(0); });

  var all = $('#all-wishes');
  $('#all-list').innerHTML = DESEOS.map(function (d, i) { return '<li class="wish"><span class="wish-num"><b>' + (i + 1) + '</b></span><p class="wish-text' + (d.length > 70 ? ' is-long' : '') + '">' + (i + 1 === BROMA.n ? '<s>' + BROMA.texto + '</s> ' : '') + d + '</p></li>'; }).join('');
  function closeAll() { all.hidden = true; $('#btn-wishes').focus({ preventScroll: true }); }
  press('#btn-wishes', function () { all.hidden = false; $('.all-inner').scrollTop = 0; Sonido.shine(); $('#btn-close').focus({ preventScroll: true }); });
  press('#btn-close', closeAll);
  document.addEventListener('keydown', function (e) {
    if (all.hidden) return;
    if (e.key === 'Escape') closeAll();
    if (e.key === 'Tab') { e.preventDefault(); $('#btn-close').focus(); }
  });

  var btnSound = $('#btn-sound'), muted = false;
  try { muted = localStorage.getItem('uvas-muted') === '1'; } catch (e) { /* no-op */ }
  function renderSound() { btnSound.setAttribute('aria-pressed', muted ? 'true' : 'false'); btnSound.setAttribute('aria-label', muted ? 'Activar el sonido' : 'Silenciar el sonido'); Sonido.setMuted(muted); }
  renderSound();
  btnSound.addEventListener('click', function () { muted = !muted; try { localStorage.setItem('uvas-muted', muted ? '1' : '0'); } catch (e) { /* no-op */ } renderSound(); });

  // iOS: nada de rebote, zoom ni desplazamiento de la página (la carta y la lista sí se desplazan)
  document.addEventListener('touchmove', function (e) { if (drag || !(e.target.closest && e.target.closest('.scene--letter, .all-wishes'))) { if (e.cancelable) e.preventDefault(); } }, { passive: false });
  ['gesturestart', 'gesturechange', 'contextmenu', 'dragstart', 'selectstart'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); });

  // Candado de la portada, con la hora local del teléfono:
  //   antes de las 11:10 pm → cerrado, sin contador
  //   de 11:10 a 11:55 pm   → cerrado, con el contador en reversa
  //   desde las 11:55 pm    → abierto (y se queda abierto en 2027)
  // Para probar sin candado: ?prueba=1
  var META = new Date(2027, 0, 1, 0, 0, 0).getTime();
  var VER_CONTADOR = 50 * 60, ABRIR = 5 * 60; // segundos antes de la medianoche
  var PRUEBA = /[?&]prueba=1/.test(location.search);
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function faltan() { return Math.ceil((META - Date.now()) / 1000); }
  function cerrado() { return !PRUEBA && faltan() > ABRIR; }
  function countdown() {
    var s = faltan(), el = $('#countdown'), btn = $('#btn-open'), no = cerrado(), t, b;
    if (s <= 0) t = '¡Ya es 2027!';
    else if (s <= VER_CONTADOR) t = 'Faltan ' + pad(Math.floor(s / 60)) + ':' + pad(s % 60) + ' para el 2027';
    else t = no ? 'Mapache Mapachoso está lavando sus uvas. Vuelve a las 11:10 de la noche.' : 'Modo de prueba: sin candado';
    b = no ? (s <= VER_CONTADOR ? 'Se abre a las 11:55' : 'Todavía no…') : 'Abrir';
    if (el.textContent !== t) el.textContent = t;
    if (btn.textContent !== b) btn.textContent = b;
    btn.disabled = no;
    el.classList.toggle('is-big', no && s <= VER_CONTADOR);
  }
  countdown(); setInterval(countdown, 500);

  // al girar el teléfono o cambiar el tamaño, se recoloca todo
  var rz = null;
  function onResize() {
    clearTimeout(rz);
    rz = setTimeout(function () {
      var w = app.clientWidth, h = app.clientHeight; if (w === W && h === H) return;
      if (drag) release(true);
      measure(); sizeGrapes(); layout(view, 0);
    }, 120);
  }
  function sizeGrapes() { $('#grapes').style.setProperty('--g', G + 'px'); $('#grapes').style.setProperty('--hit', HIT + 'px'); }
  window.addEventListener('resize', onResize); window.addEventListener('orientationchange', onResize);

  measure(); sizeGrapes(); scene0();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (current === 0) layout('0', 0); });

  // para revisar una escena: ?escena=N (0 a 5)
  var q = /[?&]escena=([0-5])/.exec(location.search);
  if (q && +q[1] > 0) {
    var n = +q[1];
    if (n >= 3) grapes.forEach(function (g) { g.state = 'glass'; g.slot = g.i; served = 12; g.el.classList.add('is-on'); });
    if (n >= 4) { grapes.forEach(function (g) { g.state = 'eaten'; g.el.classList.remove('is-on'); }); stars.forEach(function (s) { s.classList.add('is-lit'); }); eaten = 12; }
    if (n === 3) { view = '2b'; layout('2b', 0); }
    go(n);
  }
})();
