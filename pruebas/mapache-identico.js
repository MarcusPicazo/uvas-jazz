// Compara al mapache SIN ROPA con el original de graduacion-jazz: deben diferir en 0 píxeles.
//   node pruebas/mapache-identico.js <url> <ruta a graduacion-jazz/index.html> [carpeta]
const { chromium } = require('playwright'), fs = require('fs');
const [, , url, ref, out] = process.argv;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1050, height: 750 }, deviceScaleFactor: 2 });
  const original = fs.readFileSync(ref, 'utf8').match(/<svg id="mapache-svg"[\s\S]*?<\/svg>/)[0];
  await p.goto(url); await p.waitForTimeout(500);
  const nuestro = await p.evaluate(() => document.querySelector('#mapache-svg').outerHTML);
  const quita = { original: '#toga,#birrete,.sleeve', nuestro: '.ropa' };
  const pinta = async (svg, sel, mas) => { // página en blanco, misma posición y tamaño
    await p.setContent(`<style>body{margin:0;background:#fff}svg{width:1050px;height:750px;display:block}${mas}</style>${svg}`);
    await p.evaluate(s => document.querySelectorAll(s).forEach(e => e.remove()), sel);
    return p.screenshot();
  };
  const dif = (x, y) => p.evaluate(async ([x, y]) => {
    const px = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const a = await px(x), c = await px(y); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== c[i] || a[i + 1] !== c[i + 1] || a[i + 2] !== c[i + 2]) n++; return [n, a.length / 4];
  }, [x.toString('base64'), y.toString('base64')]);
  let mal = 0;
  for (const [n, css] of [['boca cerrada', '#mouth-open{opacity:0}'], ['boca abierta', '#mouth-smile{opacity:0}']]) {
    const A = await pinta(original, quita.original, css), B = await pinta(nuestro, quita.nuestro, css);
    if (out) { fs.writeFileSync(`${out}/original.png`, A); fs.writeFileSync(`${out}/nuestro.png`, B); }
    const [d, t] = await dif(A, B); mal += d; console.log(`SVG aislado, ${n}: ${d} píxeles distintos de ${t}`);
  }
  // dentro de la página real, con sus estilos y las animaciones congeladas
  await p.goto(url + '/?escena=1'); await p.waitForTimeout(400);
  await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}.world,#app,.fx,.btn-sound,.mapache-shadow{display:none!important}.mapache{opacity:1!important;transform:none!important}body{background:#fff!important}' });
  await p.evaluate(s => document.querySelectorAll(s).forEach(e => e.remove()), quita.nuestro); await p.waitForTimeout(150);
  const A = await p.screenshot();
  await p.evaluate(([svg, s]) => { document.querySelector('#mapache-svg').outerHTML = svg; document.querySelectorAll(s).forEach(e => e.remove()); }, [original, quita.original]); await p.waitForTimeout(150);
  const [d, t] = await dif(A, await p.screenshot()); mal += d; console.log(`En la página: ${d} píxeles distintos de ${t}`);
  await b.close(); process.exit(mal ? 1 : 0);
})();
