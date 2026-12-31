// Juega la experiencia completa con Playwright y revisa que todo salga bien.
//   (antes de las 11:55 pm del 31 dic, usa la url con ?prueba=1)
//   node pruebas/partida.js <url> <ancho> <alto> <arrastre|toque|teclado> [carpeta-de-capturas]
const { chromium } = require('playwright');
const [, , url = 'http://localhost:3000', w = '390', h = '844', modo = 'arrastre', out] = process.argv;
const DESEOS = ['Que te rías tanto que te duela la panza.', 'Que tengas salud, tú y toda la gente que amas.', 'Que se te abran puertas que hoy ni te imaginas.', 'Que nunca dudes de lo inteligente y valiente que eres.', '¡Era porque dejes de estar tan apestosa!', 'Que conozcas ese lugar con el que siempre has soñado.', 'Que tengas la mejor y la más mapachosa salud que pueda haber, pues eres muy fuerte y te la mereces.', 'Que los días difíciles sean cortos y los abrazos, largos.', 'Que comas delicioso y siempre haya mucho postre… para que nos invites a mí, Mapache, y a Marcus.', 'Que te atrevas a eso que hoy te da un poquito de miedo.', 'Que sientas, todos los días, lo mucho que te quieren.', 'Y el deseo de este mapache: que haya muchas más aventuras contigo.'];
const CARTA = ['Jazz:', 'Mapache Mapachoso ya se comió sus doce uvas, así que ahora me toca a mí.', 'Primero, lo de Navidad. Decir «Feliz Navidad» nunca ha sido mi costumbre, y por eso no me salió. Pero para ti era importante, y con eso debió bastarme. Perdóname.', 'Este año volvimos a hablar, después de dos… extremadamente largos años… y es lo más bonito que me dejó este año y, francamente, lo más bonito que me ha pasado en la vida.', 'Sin exagerar, no encuentro algo más bonito que despertarme con mi astronauta, o ver tus caras por videollamada cuando te molesto, escuchar tu voz con tus conciertos, jajaja, o que hagamos preguntas por una hora y que ambos nos conozcamos mejor… No sé, Jazmín… no hay nada mejor en mi vida que tú…', 'Te graduaste y me sentí orgullosísimo de ti, ¡no sabes cuánto! Después de ver todo lo que luchas a diario y que logres tus objetivos, me inspira muchísimo a seguir adelante y me emociona muchísimo ver todo lo que te depara.', '¡Eres la mujer más hermosa, inteligente, fuerte, resiliente, lista, astuta y apestosa que existe en todo el mundo! Y eres el amor de mi vida, y absolutamente nadie podrá tener ese lugar en mi corazón. No podría amar a nadie como te amo a ti desde hace 4 años, ¡pues no existe nada mejor en este mundo que tú!', '¡Además tienes una cabezototota! ¡Alguien tiene que cuidar esa cabezota, jaja!', 'Gracias por tu risa, por tu paciencia y por seguirle el juego a un mapache siempre.', 'No sé qué traiga el 2027… En verdad no tengo la menor idea, pero SÍ sé que quiero que te encuentre feliz, tranquila y haciendo lo que te gusta, lo que te apasiona, cumpliendo tus sueños, tus metas.', 'Y si me dejas estar cerca para verlo, yo también voy a ser feliz, el hombre más feliz de todo el mundo, mi ojotes hermosa.', 'Te amo mucho, Jazmín.', 'Feliz Año Nuevo, mi Rapi Jazz.', '— Marcus(y Mapache Mapachoso, que ya no puede con tantas uvas)'];
const W = +w, H = +h, movil = W < 700, errores = [], fallos = [];
const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗ ' + m); } };

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: movil, isMobile: movil, reducedMotion: process.env.REDUCIDO ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) errores.push(m.text()); });
  p.on('pageerror', e => errores.push(e.message));
  p.on('requestfailed', r => errores.push('falló ' + r.url()));
  // cuenta los sonidos que dispara la página
  await p.addInitScript(() => { window.__s = {}; document.addEventListener('DOMContentLoaded', () => { const S = window.Sonido; ['bell', 'clink', 'nam', 'shine', 'boom', 'crunch'].forEach(k => { const f = S[k]; S[k] = function (a) { (window.__s[k] = window.__s[k] || []).push(a); (window.__t = window.__t || []).push([k, performance.now()]); if (k === 'crunch') mordida(); return f.apply(S, arguments); }; });
    // ¿dónde estaba la uva al morder? (respecto a la abertura de la boca)
    let ya = new Set(); window.__m = [];
    function mordida() { const u = [...document.querySelectorAll('.grape')].find(e => e.style.opacity === '0' && !ya.has(e)); ya.add(u); const r = u.getBoundingClientRect(), b = document.querySelector('#mouth-open').getBoundingClientRect(); window.__m.push([(r.left + r.width / 2 - b.left - b.width / 2) / b.width, (r.top + r.height / 2 - b.top - b.height / 2) / b.height]); } }, { capture: true, once: true }); });
  const foto = n => out ? p.screenshot({ path: `${out}/${W}x${H}-${n}.png` }) : null;
  const click = s => movil ? p.tap(s) : p.click(s);
  const listo = s => p.waitForSelector(s, { timeout: 12000 });
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const centro = i => p.evaluate(i => { const g = document.querySelectorAll('.grape.can-pick')[i]; if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }, i);
  const boca = () => p.evaluate(() => { const m = document.querySelector('#head').getScreenCTM(); return { x: m.a * 100 + m.c * 105 + m.e, y: m.b * 100 + m.d * 105 + m.f }; });
  const vaso = () => p.evaluate(() => { const r = document.querySelector('#glass-front').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.3 }; });
  async function arrastra(a, d, alMedio) {
    const N = 8;
    if (movil) await touch('touchStart', a.x, a.y); else { await p.mouse.move(a.x, a.y); await p.mouse.down(); }
    for (let i = 1; i <= N; i++) { const x = a.x + (d.x - a.x) * i / N, y = a.y + (d.y - a.y) * i / N; if (movil) await touch('touchMove', x, y); else await p.mouse.move(x, y); await p.waitForTimeout(14); }
    if (alMedio) await alMedio();
    if (movil) await touch('touchEnd'); else await p.mouse.up();
  }
  const encimados = () => p.evaluate(() => {
    const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const c = document.querySelector('.clock svg'), m = c.getScreenCTM(), rel = { l: m.e - 100 * m.a, r: m.e + 100 * m.a, t: m.f - 100 * m.a, b: m.f + 100 * m.a };
    const hd = document.querySelector('#mapache-svg').getScreenCTM(), cab = { l: hd.e + 20 * hd.a, r: hd.e + 180 * hd.a, t: hd.f - 12 * hd.a, b: hd.f + 127 * hd.a };
    const gl = R('#glass-front'), w = R('#wish'), snd = R('#btn-sound'), bb = document.querySelector('#bubble').classList.contains('is-shown') ? R('#bubble') : null;
    const x = (a, b) => a && b && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
    const o = []; if (x(rel, w)) o.push('reloj/deseo'); if (x(w, cab)) o.push('deseo/mapache'); if (x(gl, w)) o.push('vaso/deseo'); if (x(rel, cab)) o.push('reloj/mapache'); if (x(bb, w)) o.push('globo/deseo'); if (x(snd, rel)) o.push('sonido/reloj'); if (x(snd, w)) o.push('sonido/deseo'); if (x(bb, rel)) o.push('globo/reloj');
    [['deseo', w], ['vaso', gl], ['reloj', rel], ['globo', bb]].forEach(([n, r]) => { if (r && (r.l < -1 || r.t < -1 || r.r > innerWidth + 1 || r.b > innerHeight + 1)) o.push(n + ' fuera de pantalla'); });
    const t = document.querySelector('#wish-text'); if (t.scrollWidth > t.clientWidth + 1) o.push('texto cortado');
    return o;
  });
  async function turno(i, destino) {
    const n = (await p.$$('.grape.can-pick')).length, c = await centro(n - 1);
    ok(c.w >= 47.99, 'área táctil menor a 48 px: ' + c.w);
    if (modo === 'arrastre') await arrastra(c, destino, i === 3 ? () => foto(destino.n + '-arrastrando') : null);
    else if (modo === 'toque') { // tres toques rápidos: solo debe contar uno
      for (let k = 0; k < 3; k++) movil ? await p.touchscreen.tap(c.x, c.y) : await p.mouse.click(c.x, c.y);
    } else { if (i === 1) await p.evaluate(() => document.querySelector('.grape.can-pick').focus()); await p.keyboard.press('Enter'); }
  }

  await p.goto(url); await p.waitForTimeout(1500); await foto('0-portada');
  ok(/^Faltan |^¡Ya es 2027!$|^Modo de prueba/.test(await p.textContent('#countdown')), 'cuenta regresiva');
  await click('#btn-open'); await p.waitForTimeout(4400); await foto('1a-reverencia');
  await listo('#btn-yes.is-shown'); await p.waitForTimeout(700); await foto('1b-saludo'); await click('#btn-yes');

  // --- servir ---
  await listo('.grape.can-pick'); await p.waitForTimeout(500); await foto('2a-racimo');
  if (modo === 'arrastre') { // soltarla lejos: regresa y no cuenta
    const c = await centro(0); await arrastra(c, { x: W * 0.5, y: 12 }); await p.waitForTimeout(600);
    ok(await p.textContent('#count') === '0', 'soltar lejos no debe contar');
    const c2 = await centro(0); ok(Math.hypot(c.x - c2.x, c.y - c2.y) < 2, 'la uva regresa a su lugar');
  }
  for (let i = 1; i <= 12; i++) {
    await turno(i, { ...await vaso(), n: '2b' });
    await p.waitForFunction(n => document.querySelector('#count').textContent === String(n), i, { timeout: 5000 }).catch(() => ok(0, 'contador en ' + i));
    if (modo === 'toque') await p.waitForTimeout(60);
    if ([1, 6, 12].includes(i)) { await p.waitForTimeout(120); await foto('2c-vaso' + String(i).padStart(2, '0')); }
  }
  const dentro = await p.evaluate(() => { const v = document.querySelector('#glass-front').getBoundingClientRect(), g = v.width / 4.8; return [...document.querySelectorAll('.grape')].every(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x - g / 2 >= v.left + g * 0.1 && x + g / 2 <= v.right - g * 0.1 && y + g / 2 <= v.bottom && y - g / 2 >= v.top + g * 0.3; }); });
  ok(dentro, 'todas las uvas dentro del vaso');
  const juntas = await p.evaluate(() => new Promise(fin => { let peor = 0; const v = document.querySelector('#glass-front'), g = [...document.querySelectorAll('.grape')], t0 = performance.now(); const rel = () => { const l = v.getBoundingClientRect(); return g.map(e => e.getBoundingClientRect().left - l.left); }, r0 = rel(); (function f() { rel().forEach((x, i) => { peor = Math.max(peor, Math.abs(x - r0[i])); }); performance.now() - t0 < 1300 ? requestAnimationFrame(f) : fin(peor); })(); }));
  ok(juntas < 6, 'las uvas se separan del vaso al moverse: ' + juntas.toFixed(1) + ' px');
  await listo('#btn-bells.is-shown'); await p.waitForTimeout(700); await foto('2d-listo'); await click('#btn-bells');

  // --- campanadas ---
  await listo('.grape.can-pick'); await p.waitForTimeout(500); await foto('3a-inicio');
  ok(await p.$$eval('.cn.is-lit', e => e.length) === 0, 'los números empiezan apagados');
  const vistos = [];
  for (let i = 1; i <= 12; i++) {
    await turno(i, { ...await boca(), n: '3b' });
    if ([1, 6].includes(i)) { await p.waitForSelector('.is-chewing', { timeout: 4000 }); await p.waitForTimeout(200); await foto('3b-mastica' + i); }
    await p.waitForFunction(n => document.querySelector('#wish').classList.contains('is-shown') && document.querySelector('#wish-num').textContent === String(n), i, { timeout: 6000 }).catch(() => ok(0, 'deseo ' + i));
    if (i === 5) { // la broma: boda → «perdón» → el deseo de verdad y la risa
      ok(/se casen este 2027/.test(await p.textContent('#wish-text')), 'broma del deseo 5'); await foto('3-broma-1');
      await p.waitForFunction(() => document.querySelector('#bubble').classList.contains('is-shown'), null, { timeout: 6000 }); await p.waitForTimeout(500); await foto('3-broma-2');
      await p.waitForFunction(t => document.querySelector('#wish-text').textContent === t, DESEOS[4], { timeout: 9000 });
      await p.waitForFunction(() => document.querySelector('#mapache').classList.contains('is-laughing'), null, { timeout: 5000 }); await p.waitForTimeout(500); await foto('3-broma-3');
    }
    vistos.push(await p.textContent('#wish-text'));
    ok(await p.$$eval('.cn.is-lit', e => e.length) === i, 'números encendidos en ' + i);
    ok((await p.evaluate(() => window.__s.bell.length)) === i, 'una sola campanada en ' + i);
    if ([3, 6, 9, 11].includes(i)) { await listo('#bubble.is-shown'); await p.waitForTimeout(650); await foto('3c-uva' + String(i).padStart(2, '0')); }
    else if ([1, 8, 12].includes(i)) { await p.waitForTimeout(850); await foto('3c-uva' + String(i).padStart(2, '0')); }
    if (i < 12) await p.waitForFunction(() => document.querySelectorAll('.grape.can-pick').length, null, { timeout: 4000 });
    (await encimados()).forEach(o => ok(0, 'uva ' + i + ': ' + o));
    if (i === 5) { await p.waitForTimeout(1500); ok(await p.textContent('#wish-num') === '5' && await p.isVisible('#wish.is-shown'), 'el deseo espera sin avanzar solo'); }
  }
  ok(JSON.stringify(vistos) === JSON.stringify(DESEOS), 'los 12 deseos en orden y con texto exacto');
  await listo('#btn-midnight.is-shown'); await p.waitForTimeout(700); await foto('3d-feliz'); await click('#btn-midnight');

  // --- medianoche ---
  await p.waitForTimeout(1150); await foto('4a-lasdoce'); await p.waitForTimeout(1300); await foto('4a-sombrero'); await p.waitForTimeout(3300); await foto('4b-feliz2027');
  ok(await p.$$eval('#wish-stars .is-lit', e => e.length) === 12, '12 estrellas en el cielo');
  await listo('.envelope.is-ready'); await p.waitForTimeout(700); await foto('4c-sobre'); await click('#envelope');

  // --- carta ---
  await p.waitForTimeout(3000); await foto('5a-abre');
  await listo('.letter.is-in'); await p.waitForTimeout(4500); await foto('5b-carta');
  const fin = Date.now() + 150000;
  while (Date.now() < fin && !await p.$('#letter-actions.is-shown')) { await p.evaluate(() => { const s = document.querySelector('#scene-5'); s.scrollTop = s.scrollHeight; }); await p.waitForTimeout(250); }
  const c = await p.$$eval('.lp', e => e.map(x => x.textContent.trim()));
  ok(JSON.stringify(c) === JSON.stringify(CARTA), 'carta con texto exacto');
  ok(await p.$$eval('.lp, .sign-2', e => Math.min(...e.map(x => parseFloat(getComputedStyle(x).fontSize)))) >= 18, 'letra de la carta ≥ 18 px');
  await p.waitForTimeout(1100); await foto('5c-final');
  if (out) { const alto = await p.evaluate(() => document.querySelector('#scene-5').scrollHeight); await p.setViewportSize({ width: W, height: Math.max(H, alto) }); await p.waitForTimeout(500); await foto('5e-carta-completa'); await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(400); }
  // la uva entra en la boca (no en la nariz ni en la barbilla) y el ritmo es mordida+campanada → respiro → deseo
  const mord = await p.evaluate(() => window.__m); ok(mord.length === 12 && mord.every(m => Math.abs(m[0]) < 0.25 && Math.abs(m[1]) < 0.25), 'uvas fuera de la boca: ' + JSON.stringify(mord));
  const tiempos = await p.evaluate(() => { const t = window.__t, at = k => t.filter(x => x[0] === k).map(x => x[1]), c = at('crunch'), b = at('bell'), s = at('shine'); return c.map((x, i) => [Math.round(b[i] - x), Math.round(s.find(y => y > b[i]) - b[i])]); });
  console.log('  mordida→campanada→deseo (ms): ' + tiempos.map(t => t.join('/')).join('  '));
  if (!process.env.REDUCIDO) ok(tiempos.every(t => t[0] >= 0 && t[0] < 180 && t[1] > 1200), 'ritmo');
  await click('#btn-wishes'); await p.waitForTimeout(600); await foto('5d-deseos');
  ok(JSON.stringify(await p.$$eval('#all-list .wish-text', e => e.map(x => x.textContent.replace(/^Porque Marcus.*2027… /, '')))) === JSON.stringify(DESEOS), 'lista de 12 deseos');
  await p.evaluate(() => document.querySelector('#btn-close').scrollIntoView()); await click('#btn-close');
  ok(await p.evaluate(() => window.__s.clink.length === 12 && window.__s.nam.length === 12 && window.__s.bell[11] === true && !window.__s.bell.slice(0, 11).some(Boolean) && window.__s.boom.length > 3), 'sonidos: 12 tin, 12 ñam, campanada 12 grande y fuegos');

  // --- volver a empezar: vuelve limpia y se puede jugar otra vez ---
  await click('#btn-replay'); await p.waitForTimeout(900);
  ok(await p.getAttribute('body', 'data-scene') === '0' && await p.$$eval('.is-lit', e => e.length) === 0, 'reinicio limpio');
  await click('#btn-open'); await listo('#btn-yes.is-shown'); await click('#btn-yes'); await listo('.grape.can-pick'); await p.waitForTimeout(300);
  ok(await p.$$eval('.grape.can-pick', e => e.length) === 12 && await p.textContent('#count') === '0', '12 uvas nuevas al reiniciar');
  await turno(1, await vaso()); await p.waitForTimeout(1000); ok(await p.textContent('#count') === '1', 'se juega de nuevo');
  ok(!errores.length, 'consola: ' + errores.join(' | '));
  console.log(`${fallos.length ? 'FALLÓ' : 'BIEN '} ${W}x${H} ${modo}${process.env.REDUCIDO ? ' (movimiento reducido)' : ''} — ${fallos.length} fallos`);
  await b.close(); process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.log('ERROR ' + W + 'x' + H + ' ' + modo + ': ' + e.message.split('\n').slice(0, 4).join(' / ')); process.exit(2); });
