# Piedras que hablan · Arqueología de los lugares santos

Apartado de la web de la Revista Tierra Santa con artículos de arqueología (de momento, Cafarnaúm y Nazaret).

- Carpeta independiente, como `caminos/`: funciona sola en `…/arqueologia/`. El enlace «Revista Tierra Santa» de arriba lleva a la portada (`../`).
- **Aún no está enlazada desde la portada** de la revista: solo entra quien tenga la dirección. Cuando se decida, se añade su bloque en `index.html` como los de Caminos y Santos Lugares.
- Diseño: los mismos colores y letras que la web (Taviraj y Montserrat, en `fuentes/`). Estilos en `css/arqueologia.css`.
- **Contenido**: los textos de cada artículo están en `herramientas/arqueologia.py`. Para cambiar un texto o añadir un lugar, se edita ahí y se ejecuta `py herramientas\arqueologia.py`: rehace `arqueologia/index.html` y la página de cada lugar.
- Imágenes y vídeos en `media/`: `<lugar>-1…4.webp` (una por época, más su versión `-720` para el móvil), `tarjeta-<lugar>.webp` (4:5, para la lista), `<lugar>.mp4` y `<lugar>-video.jpg`.
- Todas las imágenes son recreaciones artísticas hipotéticas y van rotuladas así. Fuentes: Custodia de Tierra Santa y Studium Biblicum Franciscanum (ver la skill «arqueologia-tierra-santa»).
- De momento solo en español.
