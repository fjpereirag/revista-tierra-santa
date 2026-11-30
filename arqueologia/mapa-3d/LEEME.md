# Piedras que hablan · los lugares en el mapa 3D (PRUEBA)

Página de prueba, **no enlazada** desde la web. Carpeta independiente: se puede borrar entera sin afectar a nada.

- Muestra los 6 artículos de `arqueologia/` sobre el relieve real de Tierra Santa en 3D: vuelo de cámara a cada lugar,
  ficha con imagen, épocas y enlace al artículo, recorrido automático, fondo satélite/relieve y control del relieve.
- Técnica de mapa adaptada de **Nepsis Ministries · Holy Land 3D Map** (licencia MIT, `vendor/nepsis-LICENSE.txt`):
  https://github.com/benja-admin/nepsis-interactive-maps
- Biblioteca: MapLibre GL (BSD-3, en local en `vendor/`). Relieve: NASA SRTM vía Tilezen (AWS). Imágenes: Esri.
  Los mosaicos del mapa se cargan de internet (públicos, sin clave): **sin conexión no se ve el terreno**.
- Datos de los lugares en `lugares.js` (textos copiados de `arqueologia/index.html`; `camara` = punto de vista de cada vuelo).
- Solo en español. Si se aprueba, falta: traducciones, enlace desde «Piedras que hablan» y revisar coordenadas con la Custodia.
- Abrir: `ABRIR-WEB.bat` → http://localhost:4360/arqueologia/mapa-3d/
