// Partículas en canvas: confeti y destellos (delante) y fuegos artificiales (en el cielo).
// Parte del módulo FX de graduacion-jazz.
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  /* ---------- confeti y destellos ---------- */
  window.FX = (function () {
    var canvas = document.getElementById('fx'), c = canvas.getContext('2d');
    var W = 0, H = 0, parts = [], running = false, ambient = false, lastT = 0, sparkAcc = 0, rains = [];
    var CONFETTI = ['#cda45e', '#e8c788', '#f0dcae', '#fbeac0', '#b88d47', '#ffffff', '#f7f4ea'];

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function addConfetti(x, y, vx, vy) {
      if (parts.length > 420) return;
      parts.push({ k: 'c', x: x, y: y, vx: vx, vy: vy, w: rand(6, 11), h: rand(3, 6), r: rand(0, 6.28), vr: rand(-6, 6), flip: rand(0, 6.28), vflip: rand(5, 11), color: pick(CONFETTI), drag: rand(0.985, 0.993), life: 0, max: rand(5, 8) });
    }
    function addSpark() {
      parts.push({ k: 's', x: rand(0, W), y: H + 10, vx: rand(-6, 6), vy: rand(-28, -14), size: rand(1, 2.2), tw: rand(0, 6.28), life: 0, max: rand(8, 14) });
    }
    // chispas pequeñas (uva comida, estrella encendida)
    function glitter(x, y, n, power) {
      if (reduce) n = Math.ceil(n / 4);
      for (var i = 0; i < n; i++) {
        var a = rand(0, 6.28), s = rand(30, 130) * (power || 1);
        parts.push({ k: 'g', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, size: rand(1.2, 3), life: 0, max: rand(0.5, 1), color: pick(['#fff3cd', '#f0dcae', '#e8c788', '#e2e57f']) });
      }
      run();
    }
    function burst(x, y, count, power) {
      if (reduce) count = Math.ceil(count / 8);
      for (var i = 0; i < count; i++) {
        var a = rand(-Math.PI * 0.92, -Math.PI * 0.08), sp = rand(260, 720) * (power || 1);
        addConfetti(x, y, Math.cos(a) * sp, Math.sin(a) * sp);
      }
      run();
    }
    function rain(count, secs) {
      if (reduce) count = Math.ceil(count / 8);
      var n = 0, id = setInterval(function () {
        addConfetti(rand(0, W), rand(-40, -10), rand(-40, 40), rand(60, 180)); run();
        if (++n >= count) clearInterval(id);
      }, (secs * 1000) / count);
      rains.push(id);
    }
    function cannons(count) {
      if (reduce) count = Math.ceil(count / 8);
      for (var i = 0; i < count; i++) {
        var left = i % 2, sp = rand(420, 900), a = rand(0.95, 1.35);
        addConfetti(left ? -8 : W + 8, H * 0.82, Math.cos(a) * sp * (left ? 1 : -1) * 1.1, -Math.sin(a) * sp);
      }
      run();
    }
    function setAmbient(on) { ambient = on && !reduce; if (ambient) run(); }
    function clear() { parts = []; rains.forEach(clearInterval); rains = []; }
    function run() { if (running) return; running = true; lastT = performance.now(); requestAnimationFrame(loop); }
    function loop(now) {
      var dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
      c.clearRect(0, 0, W, H);
      if (ambient) { sparkAcc += dt * 1.8; while (sparkAcc >= 1) { sparkAcc -= 1; addSpark(); } }
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.life += dt;
        if (p.k === 'c') {
          p.vx *= p.drag; p.vy = Math.min(210, p.vy * p.drag + 520 * dt);
          p.x += p.vx * dt + Math.sin(p.life * 3 + p.flip) * 0.6; p.y += p.vy * dt;
          p.r += p.vr * dt; p.flip += p.vflip * dt;
          c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.flip));
          c.fillStyle = p.color; c.globalAlpha = Math.max(0, Math.min(1, (p.max - p.life) * 1.5));
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
        } else if (p.k === 'g') {
          p.vx *= 0.96; p.vy = p.vy * 0.96 + 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          c.globalAlpha = Math.max(0, 1 - p.life / p.max); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, 6.28); c.fill(); c.globalAlpha = 1;
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.tw += dt * 3;
          var a = Math.max(0, Math.min(1, p.life / 1.5, (p.max - p.life) / 2)) * (0.4 + 0.35 * Math.sin(p.tw));
          c.fillStyle = '#f0dcae'; c.globalAlpha = a;
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, 6.28); c.fill();
          c.globalAlpha = a * 0.22; c.beginPath(); c.arc(p.x, p.y, p.size * 3.2, 0, 6.28); c.fill(); c.globalAlpha = 1;
        }
        if (p.life > p.max || p.y > H + 40) parts.splice(i, 1);
      }
      if (parts.length || ambient) requestAnimationFrame(loop);
      else { running = false; c.clearRect(0, 0, W, H); }
    }
    window.addEventListener('resize', resize); resize();
    return { burst: burst, rain: rain, cannons: cannons, glitter: glitter, setAmbient: setAmbient, clear: clear };
  })();

  /* ---------- fuegos artificiales ---------- */
  window.Fuegos = (function () {
    var canvas = document.getElementById('fireworks'), c = canvas.getContext('2d');
    var W = 0, H = 0, rockets = [], sparks = [], running = false, lastT = 0, every = 0, acc = 0, soft = false, idle = 0;
    var COLORS = [['#ffe9ad', '#f4c869'], ['#fff6dc', '#e8c788'], ['#ffd9a0', '#ff9f6b'], ['#ffd6e2', '#f28fae'], ['#cfe0ff', '#7ea2ff'], ['#e6f3b5', '#b9cf55']];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function launch(x, y) {
      // en el teléfono la torre queda al centro: los fuegos se abren a los lados, donde sí se ven
      var side = W < H ? (Math.random() < 0.5 ? rand(0.06, 0.24) : rand(0.76, 0.94)) : rand(0.08, 0.92);
      var tx = x === undefined ? W * side : x, ty = y === undefined ? rand(H * 0.06, H * (W < H ? 0.27 : 0.42)) : y;
      rockets.push({ x: tx + rand(-40, 40), y: H * 0.8, sx: 0, tx: tx, ty: ty, sy: H * 0.8, t: 0, d: rand(0.6, 0.85) });
      rockets[rockets.length - 1].sx = rockets[rockets.length - 1].x;
      if (!soft) window.Sonido.rocket();
      run();
    }
    function explode(x, y) {
      if (sparks.length > 700) return;
      var col = pick(COLORS), kind = Math.random(), size = Math.min(W, 700) * rand(0.24, 0.4);
      var n = reduce ? 16 : soft ? 34 : Math.round(rand(52, 84));
      for (var i = 0; i < n; i++) {
        var a = (i / n) * 6.28 + rand(-0.05, 0.05), s = size * (kind < 0.3 ? rand(0.92, 1) : Math.sqrt(Math.random()) * 1.05);
        sparks.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * s * 1.9, vy: Math.sin(a) * s * 1.9, life: 0, max: kind > 0.72 ? rand(1.5, 2.2) : rand(0.9, 1.5), g: kind > 0.72 ? 75 : 45, col: col[i % 2], w: rand(1.7, 3) });
      }
      window.Sonido.boom(soft);
    }
    function set(rate, isSoft) { every = rate ? 1 / (reduce ? rate / 4 : rate) : 0; soft = !!isSoft; acc = every; if (rate) run(); }
    function clear() { rockets = []; sparks = []; every = 0; c.clearRect(0, 0, W, H); }
    function run() { idle = 0; if (running) return; running = true; lastT = performance.now(); requestAnimationFrame(loop); }
    function loop(now) {
      var dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)), i, p; lastT = now;
      // estelas: se borra poco a poco lo anterior
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt * 5.5).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      if (every) { acc += dt; if (acc >= every) { acc = rand(-0.25, 0.25) * every; launch(); if (!soft && !reduce && Math.random() < 0.3) launch(); } }
      for (i = rockets.length - 1; i >= 0; i--) {
        p = rockets[i]; p.t += dt / p.d; var e = 1 - Math.pow(1 - Math.min(1, p.t), 2), ox = p.x, oy = p.y;
        p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e;
        c.strokeStyle = '#ffe2a0'; c.lineWidth = 2; c.globalAlpha = 0.7;
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(p.x, p.y); c.stroke();
        if (p.t >= 1) { rockets.splice(i, 1); explode(p.tx, p.ty); }
      }
      var drag = Math.pow(0.16, dt);
      for (i = sparks.length - 1; i >= 0; i--) {
        p = sparks[i]; p.life += dt; p.px = p.x; p.py = p.y;
        p.vx *= drag; p.vy = p.vy * drag + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        var a = 1 - p.life / p.max;
        if (a <= 0) { sparks.splice(i, 1); continue; }
        c.globalAlpha = a * (a < 0.4 ? rand(0.4, 1) : 1); c.strokeStyle = p.col; c.lineWidth = p.w;
        c.beginPath(); c.moveTo(p.px, p.py); c.lineTo(p.x, p.y); c.stroke();
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      if (rockets.length || sparks.length || every) idle = 0; else idle += dt;
      if (idle < 1) requestAnimationFrame(loop); else { running = false; c.clearRect(0, 0, W, H); }
    }
    window.addEventListener('resize', resize); resize();
    return { launch: launch, set: set, clear: clear };
  })();
})();
