# Getsemaní en corte

Lámina 3D tipo «corte» de Getsemaní, con la roca de la Agonía en el centro. Se ve dentro del artículo de «Piedras que hablan» (`arqueologia/getsemani/`, en los 4 idiomas) y también sola, a pantalla completa.
carpeta independiente, se puede borrar entera. Hecha copiando `corte-cafarnaum` / `corte-nazaret`.

- Cuatro épocas: olivar del s. I, basílica bizantina (finales del s. IV), iglesia cruzada del Salvador (s. XII, con otra orientación)
  y basílica de Todas las Naciones (A. Barluzzi, 1924).
- Medidas de la iglesia bizantina en la cabecera de `corte.js` (CMHL de la Universidad Hebrea, según las excavaciones de la Custodia).
  Iglesia cruzada, alturas, cubiertas, atrio y proporciones de la basílica actual: aproximados. Rotulada como recreación hipotética.
- Abrir: `ABRIR-WEB.bat` → http://localhost:4360/arqueologia/corte-getsemani/

- Dentro del artículo se carga como `corte-getsemani/?incrustado=1&l=xx`: solo la escena, sin zoom con la rueda y, en el móvil, sin mover la cámara con el dedo (para poder bajar por la página). El artículo le dice la época que se está leyendo con `postMessage({ corte: 0..3 | "todas" })`. En inglés, italiano y portugués se ocultan los rótulos, que están en español.
