// Gestos difíciles: soltar fuera, toques muy rápidos, dos dedos, cancelaciones y girar el teléfono a media partida.
//   node pruebas/gestos.js <url> [carpeta-de-capturas]
const { chromium } = require('playwright');
const [, , url = 'http://localhost:3000', out] = process.argv, fallos = [], errores = [];
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fallos.push(m); };
const V = { width: 390, height: 844 }, X = { width: 844, height: 390 };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: V, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), pausa = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => errores.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && errores.push(m.text()));
  const T = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  const foto = n => out ? p.screenshot({ path: `${out}/gestos-${n}.png` }) : null;
  const uvas = () => p.$$eval('.grape.can-pick', e => e.map(x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  const cuenta = async () => +(await p.textContent('#count')), luces = () => p.$$eval('.cn.is-lit', e => e.length);
  const vaso = () => p.evaluate(() => { const r = document.querySelector('#glass-front').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.3]; });
  const boca = () => p.evaluate(() => { const m = document.querySelector('#head').getScreenCTM(); return [m.a * 100 + m.c * 105 + m.e, m.b * 100 + m.d * 105 + m.f]; });
  const lista = () => p.waitForSelector('.grape.can-pick', { timeout: 6000 });
  const mueve = async (a, d, n = 8, extra = []) => { for (let i = 1; i <= n; i++) { await T('touchMove', [a[0] + (d[0] - a[0]) * i / n, a[1] + (d[1] - a[1]) * i / n], ...extra); await pausa(14); } };
  // nada atorado: ninguna uva en arrastre, y las del vaso dentro de él
  const sano = async m => { await pausa(900); await lista().catch(() => {});  const r = await p.evaluate(() => { const v = document.querySelector('#glass-front').getBoundingClientRect(), vis = [...document.querySelectorAll('.grape.is-on')]; const rs = vis.map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); return { drag: document.querySelectorAll('.is-drag, .is-top').length, dentro: rs.filter(c => c[0] > v.left && c[0] < v.right && c[1] > v.top && c[1] < v.bottom).length, pant: rs.every(c => c[0] > 0 && c[0] < innerWidth && c[1] > 0 && c[1] < innerHeight), tomables: vis.filter(e => e.classList.contains('can-pick')).length, scroll: scrollX + scrollY + document.scrollingElement.scrollTop, zoom: visualViewport.scale, n: vis.length }; });
    ok(!r.drag && r.pant && r.tomables > 0 && !r.scroll && r.zoom === 1, `${m} → ${JSON.stringify(r)}`); return r; };

  await p.goto(url); await pausa(700); await p.tap('#btn-open'); await p.waitForSelector('#btn-yes.is-shown', { timeout: 15000 }); await p.tap('#btn-yes'); await lista(); await pausa(300);
  console.log('Servir');
  let u = (await uvas())[0]; await T('touchStart', u); await mueve(u, [200, 30]); await T('touchEnd'); await sano('soltar lejos'); ok(await cuenta() === 0, 'no cuenta');
  u = (await uvas())[0]; await T('touchStart', u); await mueve(u, [389, 843]); await T('touchEnd'); await sano('soltar en la orilla');
  u = (await uvas())[0]; await T('touchStart', u); await mueve(u, await vaso()); await T('touchCancel'); await sano('gesto cancelado por el sistema'); ok(await cuenta() === 0, 'cancelar no cuenta');
  u = (await uvas())[0]; await T('touchStart', u); await mueve(u, [200, 400]); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await T('touchEnd'); await sano('perder el foco a medio arrastre');
  u = await uvas(); for (let i = 0; i < 12; i++) await p.touchscreen.tap(...u[i % u.length]); let r = await sano('12 toques seguidos sin esperar'); ok(await cuenta() >= 1 && r.dentro === await cuenta(), 'contador = uvas en el vaso: ' + await cuenta());
  let n = await cuenta(); u = await uvas(); await T('touchStart', [...u[0], 0]); await T('touchStart', [...u[0], 0], [...u[3], 1]);
  const v = await vaso(); await mueve(u[0], v, 8, [[u[3][0], u[3][1] - 40, 1]]); await T('touchEnd'); await sano('dos dedos sobre dos uvas'); ok(await cuenta() === n + 1, 'solo cuenta una');
  n = await cuenta(); u = await uvas(); await T('touchStart', [20, 830, 0]); await T('touchStart', [20, 830, 0], [...u[0], 1]);
  for (let i = 1; i <= 8; i++) { await T('touchMove', [20, 830, 0], [u[0][0] + (v[0] - u[0][0]) * i / 8, u[0][1] + (v[1] - u[0][1]) * i / 8, 1]); await pausa(14); } await T('touchEnd'); await sano('con otro dedo apoyado en la pantalla'); ok(await cuenta() === n + 1, 'la uva sí responde');
  n = await cuenta(); u = (await uvas())[0]; await T('touchStart', u); await mueve(u, [200, 300]); await p.setViewportSize(X); await pausa(400); await T('touchEnd'); await sano('girar con la uva en la mano'); await foto('acostado-servir');
  u = (await uvas())[0]; await T('touchStart', u); await mueve(u, await vaso()); await T('touchEnd'); await pausa(120); await p.setViewportSize(V); await sano('girar con la uva en el aire'); ok(await cuenta() === n + 1, 'cuenta una');
  while (await cuenta() < 12) { n = await cuenta(); u = (await uvas())[0]; await p.touchscreen.tap(...u); await p.waitForFunction(k => +document.querySelector('#count').textContent > k, n, { timeout: 4000 }); await pausa(60); }
  await p.waitForSelector('#btn-bells.is-shown'); await pausa(300); await p.tap('#btn-bells'); await lista(); await pausa(300);
  console.log('Dar de comer');
  u = (await uvas()).pop(); await T('touchStart', u); await mueve(u, [370, 20]); await T('touchEnd'); await sano('soltar lejos de la boca'); ok(await luces() === 0, 'no suena campanada');
  // el imán: soltar a ~75 px de la boca por los cuatro lados
  let k = 0;
  for (const [dx, dy] of [[75, 0], [-75, 0], [0, -75], [0, 75]]) { u = (await uvas()).pop(); const m = await boca(); await T('touchStart', u); await mueve(u, [m[0] + dx, m[1] + dy]); await pausa(60); await T('touchEnd'); k++; await p.waitForFunction(q => document.querySelectorAll('.cn.is-lit').length === q, k, { timeout: 3000 }).catch(() => {}); ok(await luces() === k, `imán a 75 px (${dx}, ${dy})`); await lista(); await pausa(100); }
  u = await uvas(); for (let i = 0; i < 10; i++) await p.touchscreen.tap(...u[i % u.length]); await pausa(2600); ok(await luces() === ++k, '10 toques rápidos: una sola campanada'); await sano('después de los toques');
  u = (await uvas()).pop(); await T('touchStart', u); await mueve(u, await boca()); await p.setViewportSize(X); await pausa(400); await T('touchEnd'); await sano('girar con la uva junto a la boca'); ok(await luces() === k, 'la uva regresó sin contar'); await foto('acostado-comer');
  u = (await uvas()).pop(); await p.touchscreen.tap(...u); await pausa(120); await p.setViewportSize(V); await pausa(2600); ok(await luces() === ++k, 'girar mientras vuela a la boca: cuenta una'); await sano('después del giro');
  while (k < 12) { u = (await uvas()).pop(); await p.touchscreen.tap(...u); k++; await p.waitForFunction(q => document.querySelectorAll('.cn.is-lit').length === q, k, { timeout: 4000 }); if (k < 12) await lista(); }
  await p.waitForSelector('#btn-midnight.is-shown', { timeout: 9000 }); ok(true, 'la partida se puede terminar');
  ok(!errores.length, 'consola limpia ' + errores.join(' | '));
  console.log(fallos.length ? `FALLÓ gestos: ${fallos.length}\n` + fallos.join('\n') : 'BIEN gestos'); await b.close(); process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.log('ERROR gestos: ' + e.message.split('\n').slice(0, 4).join(' / ')); process.exit(2); });
