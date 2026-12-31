# Para Jazz 🍇

Regalo de Año Nuevo para **Jazmín (Jazz, mi Rapi Jazz)**: la tradición de las doce uvas con
**Mapache Mapachoso** vestido de gala. Ella sirve las uvas en el vasito del mapache y se las da
una por una. Cada uva hace sonar una campanada y revela un deseo. Al final aparece una carta.

Está pensada para abrirse en un iPhone la noche del 31 de diciembre de 2026. También funciona en
escritorio.

## La experiencia

| # | Escena | Qué pasa |
|---|--------|----------|
| 0 | **Portada** | «Para Jazz 🍇», el botón **Abrir** (activa el sonido en iOS) y un candado con la hora del teléfono: el contador en reversa aparece a las 11:10 pm del 31 de diciembre y el juego se abre a las 11:55 pm. Para probarla antes: `?prueba=1`. |
| 1 | **Bienvenida** | El mapache entra caminando, hace una reverencia con la patita en el pecho y pide ayuda con sus uvas. |
| 2 | **Servir las uvas** | Un racimo de 12 uvas. Cada una cae al vasito con un «tin» y se queda ahí. Contador «3 / 12». |
| 3 | **Las 12 campanadas** | Cada uva va a la boca del mapache: la campanada suena justo con la mordida, se enciende un número del reloj y, tras un respiro, sale un deseo. Al tomar la siguiente uva, el deseo anterior se vuelve una estrellita. |
| 4 | **Medianoche** | Un segundo de silencio y el reloj da las doce: un destello, fuegos artificiales, confeti, sombrero al aire y «¡Feliz 2027, Jazz!». El mapache entrega un sobre. |
| 5 | **La carta** | El sobre se abre y la carta aparece párrafo por párrafo. Al final: **Ver mis 12 deseos** y **Volver a empezar**. |

Las uvas se pueden **arrastrar**, **tocar** (viajan solas) o mover con el **teclado** (Tab y Enter).

## Verla en tu computadora

```bash
npx serve .
```

Abre la dirección que te indique (normalmente `http://localhost:3000`).

Para ir directo a una escena, agrega `?escena=N` (de 0 a 5); por ejemplo,
`http://localhost:3000/?escena=4`. Al saltar así no hay sonido, porque falta el toque en «Abrir».

## Desplegarla en Netlify

1. En Netlify elige **Add new site → Import an existing project** y selecciona este repositorio.
2. Rama: `main`. No pongas comando de build. La carpeta de publicación es `.` (ya está en `netlify.toml`).
3. Elige un nombre de sitio discreto: la página pide a los buscadores que no la indexen, pero
   **cualquiera que tenga el enlace puede abrirla**.

## Estructura

```
index.html          escenas, SVG del mapache, reloj, vasito, sobre y carta
css/styles.css      estilos y animaciones          css/fonts.css  fuentes locales
js/script.js        distribución en pantalla, arrastre de uvas, deseos y escenas
js/audio.js         todo el sonido (Web Audio API)
js/fx.js            confeti, destellos y fuegos artificiales (canvas)
fonts/              Cormorant Garamond, Jost y Dancing Script (licencia SIL OFL)
pruebas/            pruebas con Playwright
```

HTML, CSS y JavaScript puros: sin librerías, sin compilación y sin archivos de audio.

### Pruebas

Con el sitio corriendo y Playwright instalado:

```bash
node pruebas/partida.js http://localhost:3000 390 844 arrastre
```

```bash
node pruebas/gestos.js http://localhost:3000
```

```bash
node pruebas/mapache-identico.js http://localhost:3000 /ruta/a/graduacion-jazz/index.html
```

La primera juega la experiencia completa (`arrastre`, `toque` o `teclado`; con `REDUCIDO=1` usa
movimiento reducido) y comprueba que cada uva entre en la boca y que cada campanada coincida con la
mordida. La segunda prueba los gestos difíciles: soltar fuera, toques muy rápidos, dos dedos y girar
el teléfono a media partida. La tercera compara al mapache sin ropa con el original.

## Notas para Marcus

### Qué revisar antes de mandársela

1. **Ábrela en un iPhone de verdad, con volumen.** Las pruebas se hicieron con Chromium
   simulando iPhone y con WebKitGTK (el motor de Safari, pero en Linux y con ratón), no con un
   teléfono real. Revisa el arrastre, el sonido, la fluidez y que al girarlo todo se acomode.
2. **Pídele que la abra en Safari.** Los navegadores internos de WhatsApp o Instagram a veces
   bloquean el sonido.
3. **Lee la carta y los deseos una última vez.** La carta está en `index.html` (busca `class="lp"`)
   y los deseos en `js/script.js` (`DESEOS`). Si cambias un deseo, se actualiza también la lista final.
4. **Ajusta el volumen si hace falta** en `js/audio.js`: `bell` (campanadas), `boom` (fuegos) y
   `startParty` (ambiente).

### Decisiones que tomé

- **El mapache es una copia literal** del SVG de `graduacion-jazz`. Sin la ropa, la diferencia con el
  original es de 0 píxeles. Toda la ropa tiene la clase `ropa`.
- **El moño y el sombrero son los de `orquesta-mapache`, con su misma forma.** Allá el moño queda
  escondido detrás de la cabeza, así que aquí lo bajé para que se vea. El sombrero está al 70 % para
  caber entre las orejas sin taparlas.
- **La reverencia es con la patita en el pecho.** El brazo original es corto: para llegar al sombrero
  había que despegarlo del hombro y tapaba la cara. Ahora los brazos solo giran desde el hombro.
- **El imán posa la uva en la boca** al acercarla, y basta soltarla a unos 90 px. Si entra una llamada
  o se gira el teléfono a medio arrastre, la uva regresa a su lugar sin contar.
- **En el teléfono, los fuegos salen a los lados de la torre,** donde sí se ven, y detrás de
  «¡Feliz 2027, Jazz!» hay una sombra suave para que se lea bien.
- **El sobre dice «Para Jazmín»** y el sello lleva una «M». Eso no estaba en tu texto.
- **La instrucción de las campanadas es mía:** «Lleva una uva a mi boquita: una por cada campanada».
- **Los números del reloj son arábigos** para que se lean bien en el teléfono. Las manecillas avanzan
  un poco con cada uva y llegan a las doce con la última.
- **Si toma una uva y la suelta lejos,** la uva regresa y el último deseo vuelve a mostrarse.
- **En medianoche suena una campanada grande más,** aparte de las doce de las uvas.
- **La carta espera a que ella llegue a cada párrafo.** Si falta texto abajo, aparece una flechita.
- **«Volver a empezar» regresa a la portada,** con todo en cero.
- **Las fuentes están dentro del proyecto,** para que cargue bien aunque la red esté saturada esa noche.
- **El botón de sonido recuerda su última posición.** Si lo pruebas en el teléfono de ella y lo dejas en
  silencio, así se quedará.
- **No hay imagen de vista previa** al compartir el enlace, solo el título «Para Jazz 🍇». Para agregar
  una hace falta la dirección final del sitio (`og:image`).
