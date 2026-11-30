# Belén en corte

Lámina 3D tipo «corte» de la gruta de la Natividad. Se ve dentro del artículo de «Piedras que hablan» (`arqueologia/belen/`, en los 4 idiomas) y también sola, a pantalla completa.

- Cuatro épocas: gruta del s. I, basílica de Constantino (339) con atrio y octógono, basílica de Justiniano (s. VI) y la basílica de hoy
  (la misma de Justiniano, restaurada en 2013-2020) con Santa Catalina al norte.
- Medidas en la cabecera de `corte.js` (CMHL de la Universidad Hebrea). La cabecera octogonal de Constantino está en debate (Bagatti).
- Abrir: `ABRIR-WEB.bat` → http://localhost:4360/arqueologia/corte-belen/

- Dentro del artículo se carga como `corte-belen/?incrustado=1&l=xx`: solo la escena, sin zoom con la rueda y, en el móvil, sin mover la cámara con el dedo (para poder bajar por la página). El artículo le dice la época que se está leyendo con `postMessage({ corte: 0..3 | "todas" })`. En inglés, italiano y portugués se ocultan los rótulos, que están en español.
