# Nazaret en corte

Lámina 3D tipo «corte» (estilo National Geographic) de la gruta de la Anunciación en Nazaret. Se ve dentro del artículo de «Piedras que hablan» (`arqueologia/nazaret/`, en los 4 idiomas) y también sola, a pantalla completa.
carpeta independiente, se puede borrar entera sin afectar a nada. Hecha copiando `corte-cafarnaum`.

- Cuatro épocas alrededor de la misma gruta (que queda en el cruce de los dos planos del corte):
  aldea del s. I, iglesia bizantina con atrio y monasterio (ss. IV-V), basílica cruzada (s. XII) y basílica actual (G. Muzio, 1969).
  «Todas» las muestra separadas en vertical; cada época se ve sola, en su sitio.
- Botones: Cortar, Etiquetas, Tejados, Girar e «Imagen para Gemini».
- Medidas documentadas en la cabecera de `corte.js` (Custodia, CMHL según Bagatti, F. Patton 2026).
  Casas del s. I, alturas, cubiertas, monasterio, pilares y edículo cruzados y proporciones de la basílica actual: aproximados. Rotulada como recreación hipotética.
- Three.js (MIT) en local, en `vendor/`. Funciona sin internet.
- Materiales: texturas pintadas por código en `texturas.js` (las de Cafarnaúm más roca caliza, tierra rojiza y mampuesto claro).
- Abrir: `ABRIR-WEB.bat` → http://localhost:4360/arqueologia/corte-nazaret/

- Dentro del artículo se carga como `corte-nazaret/?incrustado=1&l=xx`: solo la escena, sin zoom con la rueda y, en el móvil, sin mover la cámara con el dedo (para poder bajar por la página). El artículo le dice la época que se está leyendo con `postMessage({ corte: 0..3 | "todas" })`. En inglés, italiano y portugués se ocultan los rótulos, que están en español.
