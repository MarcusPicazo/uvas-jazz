// Sonido generado con la Web Audio API: sin archivos ni música con derechos.
// Campanadas, cristal, «ñam», destellos, fuegos artificiales, ambiente y el arpegio de la carta.
window.Sonido = (function () {
  'use strict';

  var ctx = null, master = null, dry = null, wet = null, noise = null;
  var party = null, musicBus = null;
  var muted = false, started = false;
  var partyTimer = null, letterTimer = null, fireTimers = [];

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- arranque ---------- */
  function init() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }

    master = ctx.createGain();
    master.gain.value = 0;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 14; comp.ratio.value = 5;
    comp.attack.value = 0.004; comp.release.value = 0.28;
    dry = ctx.createGain();
    dry.connect(comp); comp.connect(master); master.connect(ctx.destination);

    var len = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noise.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // reverberación: respuesta al impulso sintética, más oscura conforme se apaga
    var conv = ctx.createConvolver();
    var secs = 2.6, n = Math.floor(ctx.sampleRate * secs);
    var ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var b = ir.getChannelData(ch), lp = 0;
      for (var k = 0; k < n; k++) {
        var x = k / n, a = 0.55 - 0.47 * x;
        lp += a * ((Math.random() * 2 - 1) - lp);
        b[k] = lp * Math.pow(1 - x, 2.6);
      }
    }
    conv.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = 0.5;
    wet.connect(conv); conv.connect(comp);

    party = ctx.createGain(); party.gain.value = 0; party.connect(dry);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(dry); musicBus.connect(wet);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (ctx.suspend) ctx.suspend(); } else resume();
    });
    // iOS puede interrumpir el audio (llamada, Siri): el siguiente toque lo recupera
    document.addEventListener('pointerdown', resume, true);
    return true;
  }

  function resume() {
    if (ctx && started && ctx.state !== 'running' && ctx.resume) { try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no-op */ } }
  }

  function start() {
    if (!init()) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no-op */ }
    try {
      var s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
    } catch (e) { /* no-op */ }
    started = true;
    resume();
    ramp(master.gain, muted ? 0 : 1, 0.6);
  }

  function ramp(param, v, secs) {
    var t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(v, t + secs);
  }

  function on() { return ctx && started && ctx.state !== 'closed'; }

  /* ---------- piezas básicas ---------- */
  function tone(o) { // f, t, a(taque), d(caída), g(anancia), type, dest, rev, to
    var os = ctx.createOscillator(), g = ctx.createGain();
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, o.t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, o.t + (o.glide || o.d));
    g.gain.setValueAtTime(0.0001, o.t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.g), o.t + (o.a || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, o.t + (o.a || 0.004) + o.d);
    os.connect(g); g.connect(o.dest || dry);
    if (o.rev) { var r = ctx.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(wet); }
    os.start(o.t); os.stop(o.t + (o.a || 0.004) + o.d + 0.05);
  }
  function puff(o) { // ráfaga de ruido filtrado
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f, o.t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, o.t + o.d);
    g.gain.setValueAtTime(0.0001, o.t);
    g.gain.exponentialRampToValueAtTime(o.g, o.t + (o.a || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, o.t + (o.a || 0.003) + o.d);
    s.connect(f); f.connect(g); g.connect(o.dest || dry);
    if (o.rev) { var r = ctx.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(wet); }
    s.start(o.t, rand(0, 1.5)); s.stop(o.t + (o.a || 0.003) + o.d + 0.05);
  }

  /* ---------- campanada ----------
     Parciales de campana de torre (relación con la fundamental, ganancia, caída).
     Son inarmónicos; el zumbido grave dura mucho más que los agudos. */
  var PARTIALS = [
    [0.5, 0.42, 1], [1, 0.5, 0.82], [1.19, 0.36, 0.66], [1.5, 0.2, 0.5], [2, 0.42, 0.44],
    [2.52, 0.16, 0.3], [2.67, 0.13, 0.27], [3.01, 0.17, 0.22], [4.17, 0.11, 0.15], [5.43, 0.07, 0.1], [6.8, 0.045, 0.06]
  ];
  function bell(big, delay) {
    if (!on()) return;
    var t = ctx.currentTime + (delay || 0) + 0.01;
    var f0 = big ? 146.8 : 185, len = big ? 17 : 10.5, vol = big ? 0.42 : 0.3;
    PARTIALS.forEach(function (p) {
      var dur = len * p[2];
      tone({ f: f0 * p[0], t: t, a: 0.005, d: dur, g: vol * p[1], rev: 0.5 });
      // gemelo apenas desafinado: produce el batido lento de una campana real
      tone({ f: f0 * p[0] * 1.0028 + 0.25, t: t, a: 0.005, d: dur * 0.9, g: vol * p[1] * 0.45 });
    });
    puff({ f: 2600, to: 700, t: t, d: 0.07, g: vol * 0.5, q: 0.7, rev: 0.4 });   // golpe del badajo
    if (big) { tone({ f: f0 / 2, t: t, a: 0.01, d: 6, g: 0.12 }); }
  }

  /* ---------- «tin» de cristal ---------- */
  var SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28];
  function clink(i) {
    if (!on()) return;
    var t = ctx.currentTime, f = 1318.5 * Math.pow(2, SCALE[i % 12] / 24);
    tone({ f: f, t: t, a: 0.002, d: 0.7, g: 0.13, rev: 0.45 });
    tone({ f: f * 2.71, t: t, a: 0.001, d: 0.32, g: 0.055, rev: 0.3 });
    tone({ f: f * 4.9, t: t, a: 0.001, d: 0.13, g: 0.03 });
    puff({ f: 6500, t: t, d: 0.02, g: 0.06, q: 1.2 });
  }
  function pluck() { if (on()) tone({ f: 420, to: 700, t: ctx.currentTime, a: 0.004, d: 0.09, g: 0.07, type: 'triangle' }); }
  function back() { if (on()) tone({ f: 520, to: 300, t: ctx.currentTime, a: 0.004, d: 0.14, g: 0.05, type: 'triangle' }); }

  /* ---------- «ñam»: voz con formantes que se abre y se cierra, más un mordisco ---------- */
  function nam() {
    if (!on()) return;
    var t = ctx.currentTime;
    [[0, 235, 0.3, 1], [0.36, 205, 0.24, 0.6]].forEach(function (s) {
      var t0 = t + 0.03 + s[0], os = ctx.createOscillator(), out = ctx.createGain();
      os.type = 'sawtooth';
      os.frequency.setValueAtTime(s[1] * 0.9, t0);
      os.frequency.linearRampToValueAtTime(s[1] * 1.12, t0 + s[2] * 0.4);
      os.frequency.linearRampToValueAtTime(s[1] * 0.72, t0 + s[2]);
      [[280, 850, 260, 5, 1], [2100, 1350, 1000, 7, 0.5]].forEach(function (f) {
        var b = ctx.createBiquadFilter(), g = ctx.createGain();
        b.type = 'bandpass'; b.Q.value = f[3]; g.gain.value = f[4];
        b.frequency.setValueAtTime(f[0], t0);
        b.frequency.exponentialRampToValueAtTime(f[1], t0 + s[2] * 0.42);
        b.frequency.exponentialRampToValueAtTime(f[2], t0 + s[2]);
        os.connect(b); b.connect(g); g.connect(out);
      });
      out.gain.setValueAtTime(0.0001, t0);
      out.gain.exponentialRampToValueAtTime(0.8 * s[3], t0 + s[2] * 0.3);
      out.gain.linearRampToValueAtTime(0.45 * s[3], t0 + s[2] * 0.75);
      out.gain.exponentialRampToValueAtTime(0.0001, t0 + s[2] + 0.06);
      out.connect(dry);
      os.start(t0); os.stop(t0 + s[2] + 0.1);
    });
  }

  // risa: «ja ja ja ja», cada sílaba con su soplo de aire
  function laugh() {
    if (!on()) return;
    var t = ctx.currentTime + 0.04;
    [250, 285, 270, 255, 240, 222, 205].forEach(function (hz, i) {
      var t0 = t + i * 0.2 + (i > 3 ? 0.14 : 0), v = 0.62 - i * 0.05, os = ctx.createOscillator(), out = ctx.createGain();
      puff({ f: 1500, to: 1100, t: t0 - 0.03, a: 0.01, d: 0.06, g: 0.09, q: 0.8 });
      os.type = 'sawtooth'; os.frequency.setValueAtTime(hz * 1.12, t0); os.frequency.linearRampToValueAtTime(hz * 0.86, t0 + 0.13);
      [[820, 5, 1], [1300, 7, 0.55]].forEach(function (f) {
        var b = ctx.createBiquadFilter(), g = ctx.createGain();
        b.type = 'bandpass'; b.frequency.value = f[0]; b.Q.value = f[1]; g.gain.value = f[2];
        os.connect(b); b.connect(g); g.connect(out);
      });
      out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(v, t0 + 0.025); out.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
      out.connect(dry); os.start(t0); os.stop(t0 + 0.17);
    });
  }

  // mordisco: dos crujidos cortos y jugosos
  function crunch() {
    if (!on()) return;
    var t = ctx.currentTime;
    puff({ f: 1900, to: 700, t: t + 0.05, d: 0.05, g: 0.42, q: 1 });
    puff({ f: 3200, to: 1300, t: t + 0.08, d: 0.035, g: 0.2, q: 1.2 });
    tone({ f: 260, to: 120, t: t + 0.05, a: 0.003, d: 0.07, g: 0.2 });
  }

  /* ---------- las doce en punto: vítores lejanos y un acorde que se abre ---------- */
  function hushParty() { if (on()) ramp(party.gain, 0.12, 0.6); }
  function cheer() {
    if (!on()) return;
    var t = ctx.currentTime;
    [146.8, 220, 293.7, 370, 440, 587.3, 740].forEach(function (f, i) { tone({ f: f, t: t + 0.12 + i * 0.09, a: 0.5, d: 5.5, g: 0.05, type: 'triangle', rev: 0.7 }); });
    [[700, 0.13], [1250, 0.1], [2100, 0.045]].forEach(function (c) { puff({ f: c[0], to: c[0] * 0.8, t: t + 0.15, a: 0.8, d: 4.8, g: c[1], q: 1.1, rev: 0.4 }); });
    ramp(party.gain, 0.85, 2);
  }

  /* ---------- brillo al salir un deseo ---------- */
  function shine() {
    if (!on()) return;
    var t = ctx.currentTime, r = Math.pow(2, [0, 2, 4][(Math.random() * 3) | 0] / 12);
    [1046.5, 1318.5, 1568, 1975.5, 2637].forEach(function (f, i) {
      tone({ f: f * r, t: t + i * 0.075, a: 0.012, d: 1.1 - i * 0.1, g: 0.035, rev: 0.9 });
    });
  }
  function star() { if (on()) { var t = ctx.currentTime; tone({ f: 2093, t: t, a: 0.01, d: 0.7, g: 0.025, rev: 1 }); tone({ f: 3136, t: t + 0.07, a: 0.01, d: 0.6, g: 0.016, rev: 1 }); } }
  function paper() { if (on()) { var t = ctx.currentTime; puff({ f: 2600, to: 4800, t: t, a: 0.09, d: 0.3, g: 0.07, q: 0.6 }); puff({ f: 3600, to: 1800, t: t + 0.28, a: 0.06, d: 0.25, g: 0.045, q: 0.7 }); } }
  function whoosh() { if (on()) puff({ f: 380, to: 1500, t: ctx.currentTime, a: 0.2, d: 0.45, g: 0.09, q: 0.9 }); }

  /* ---------- fuegos artificiales ---------- */
  function rocket() { if (on()) tone({ f: rand(620, 800), to: rand(1500, 2100), glide: 0.75, t: ctx.currentTime, a: 0.15, d: 0.65, g: 0.012, rev: 0.4 }); }
  var lastBoom = 0;
  function boom(soft) {
    if (!on()) return;
    var t = ctx.currentTime;
    if (t - lastBoom < 0.09) return;
    lastBoom = t;
    var v = soft ? 0.018 : rand(0.16, 0.28);
    puff({ type: 'lowpass', f: rand(500, 900), to: 70, t: t, a: 0.004, d: 0.75, g: v * 1.6, q: 0.5, rev: 0.6 });
    tone({ f: 105, to: 42, glide: 0.3, t: t, a: 0.004, d: 0.4, g: v });
    if (!soft && Math.random() < 0.6) for (var i = 0; i < 12; i++) puff({ f: rand(3000, 7500), t: t + 0.3 + rand(0, 0.8), d: 0.02, g: rand(0.012, 0.045), q: 1.6 });
  }

  /* ---------- ambiente: murmullo lejano, copas y acordes cálidos ---------- */
  var CHORDS = [[174.6, 220, 261.6, 329.6], [146.8, 220, 261.6, 349.2], [196, 233.1, 293.7, 349.2], [130.8, 196, 233.1, 329.6]];
  var murmur = false, chordN = 0;
  function startParty() {
    if (!on()) return;
    if (!murmur) {
      murmur = true;
      [[430, 0.9, 0.11, 0.17], [820, 1.2, 0.05, 0.27], [1500, 1.5, 0.015, 0.4]].forEach(function (m) {
        var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
        s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = m[0]; f.Q.value = m[1];
        g.gain.value = m[2]; l.frequency.value = m[3]; lg.gain.value = m[2] * 0.45;
        l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(party);
        s.start(0, rand(0, 1)); l.start();
      });
    }
    ramp(party.gain, 0.5, 3);
    if (partyTimer) return;
    var next = ctx.currentTime + 0.5, clinkAt = ctx.currentTime + 4;
    partyTimer = setInterval(function () {
      if (!on() || ctx.state !== 'running') return;
      var t = ctx.currentTime;
      if (next < t) next = t + 0.1;
      if (next < t + 0.6) {
        CHORDS[chordN++ % 4].forEach(function (f, i) {
          tone({ f: f, t: next + i * 0.09, a: 1.4, d: 4.2, g: 0.034, type: 'triangle', dest: party, rev: 0.25 });
        });
        next += 5;
      }
      if (clinkAt < t) {
        var f0 = rand(2300, 3300);
        tone({ f: f0, t: t, a: 0.002, d: 0.5, g: 0.02, dest: party, rev: 0.5 });
        tone({ f: f0 * 1.07, t: t + 0.05, a: 0.002, d: 0.45, g: 0.014, dest: party, rev: 0.5 });
        clinkAt = t + rand(4, 9);
      }
    }, 250);
  }
  function stopParty(secs) {
    if (partyTimer) { clearInterval(partyTimer); partyTimer = null; }
    if (ctx) ramp(party.gain, 0, secs || 2);
  }

  /* ---------- la carta: arpegio original en re mayor, lento y tierno ---------- */
  var N = { G2: 98, A2: 110, B2: 123.5, D3: 146.8, E3: 164.8, Fs3: 185, G3: 196, A3: 220, B3: 246.9, Cs4: 277.2, D4: 293.7, E4: 329.6, Fs4: 370, G4: 392, A4: 440, B4: 493.9, Cs5: 554.4, D5: 587.3, E5: 659.3, Fs5: 740 };
  var BARS = [
    ['D3 A3 D4 E4 Fs4 E4', 'A4 - - Fs4 - -'],
    ['B2 Fs3 A3 D4 E4 D4', 'E4 - Fs4 D4 - -'],
    ['G2 D3 B3 D4 Fs4 D4', 'B4 - - A4 - -'],
    ['A2 E3 A3 Cs4 E4 Cs4', 'E4 - - - - -'],
    ['Fs3 A3 D4 E4 A4 E4', 'D5 - - A4 - B4'],
    ['G2 D3 B3 D4 G4 D4', 'B4 - A4 Fs4 - -'],
    ['E3 B3 D4 G4 B4 G4', 'E4 - Fs4 G4 - -'],
    ['A2 E3 G3 D4 E4 Cs4', 'Fs4 - - E4 - -']
  ];
  function startLetter() {
    if (!on() || letterTimer) return;
    ramp(musicBus.gain, 0.9, 2.5);
    var step = 0, next = ctx.currentTime + 0.8, eighth = 0.44;
    letterTimer = setInterval(function () {
      if (!on() || ctx.state !== 'running') return;
      if (next < ctx.currentTime) next = ctx.currentTime + 0.1;
      while (next < ctx.currentTime + 0.5) {
        var bar = BARS[Math.floor(step / 6) % BARS.length], i = step % 6;
        var t = next + rand(0, 0.014), f = N[bar[0].split(' ')[i]], m = bar[1].split(' ')[i];
        keyNote(f, t, i === 0 ? 0.13 : 0.075, 2.6);
        if (m !== '-' && step >= 24) keyNote(N[m] * 2, t + 0.012, 0.06, 2.2);
        // respiro al final de cada vuelta
        next += eighth * (step % 48 === 47 ? 1.7 : 1);
        step++;
      }
    }, 120);
  }
  function keyNote(f, t, g, d) { // entre piano suave y cajita de música
    tone({ f: f, t: t, a: 0.008, d: d, g: g, type: 'triangle', dest: musicBus });
    tone({ f: f * 2, t: t, a: 0.006, d: d * 0.6, g: g * 0.3, dest: musicBus });
    tone({ f: f * 4.01, t: t, a: 0.003, d: d * 0.22, g: g * 0.1, dest: musicBus });
  }
  function stopLetter(secs) {
    if (letterTimer) { clearInterval(letterTimer); letterTimer = null; }
    if (ctx) ramp(musicBus.gain, 0, secs || 1.5);
  }

  function setMuted(m) { muted = m; if (ctx && started) ramp(master.gain, m ? 0 : 1, m ? 0.2 : 0.5); }

  return {
    start: start, setMuted: setMuted, bell: bell, clink: clink, pluck: pluck, back: back, nam: nam, laugh: laugh, crunch: crunch, cheer: cheer, hushParty: hushParty, shine: shine, star: star,
    paper: paper, whoosh: whoosh, rocket: rocket, boom: boom,
    startParty: startParty, stopParty: stopParty, startLetter: startLetter, stopLetter: stopLetter,
    context: function () { return ctx; }
  };
})();
