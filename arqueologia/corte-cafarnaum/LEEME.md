# Cafarnaúm en corte

Lámina 3D tipo «corte» (estilo National Geographic) de la casa de Pedro en Cafarnaúm. Se ve dentro del artículo de «Piedras que hablan» (`arqueologia/cafarnaum/`, en los 4 idiomas) y también sola, a pantalla completa.

- Cuatro épocas: casa del s. I, domus ecclesiae del s. IV, iglesia octogonal del s. V y Memorial de 1990.
  «Todas» las muestra separadas en vertical; cada época se ve en su sitio con las anteriores en transparencia.
- Botones: Cortar (quita el cuadrante sureste), Girar, e «Imagen para Gemini» (descarga una captura sin rótulos y da el texto para Gemini).
- Medidas documentadas en la cabecera de `corte.js` (Custodia, Corbo 1975, CMHL de la Universidad Hebrea, Ritmeyer 2022).
  Alturas, cubiertas, resto de la casa del s. I y proporciones del memorial: aproximados. Rotulada como recreación hipotética.
- Three.js (MIT) en local, en `vendor/`. Funciona sin internet.
- Materiales: texturas pintadas por código en `texturas.js` (basalto, sillares de caliza, enlucido, fresco, teja, madera, barro, hormigón, estratos), con relieve y a escala real.
- Abrir: `ABRIR-WEB.bat` → http://localhost:4360/arqueologia/corte-cafarnaum/

- Dentro del artículo se carga como `corte-cafarnaum/?incrustado=1&l=xx`: solo la escena, sin zoom con la rueda y, en el móvil, sin mover la cámara con el dedo (para poder bajar por la página). El artículo le dice la época que se está leyendo con `postMessage({ corte: 0..3 | "todas" })`. En inglés, italiano y portugués se ocultan los rótulos, que están en español.
