# Piedras que hablan · Arqueología de los lugares santos

Apartado de la web de la Revista Tierra Santa con artículos de arqueología: Cafarnaúm, Nazaret, Getsemaní, Belén, Tabga y el monte Nebo.

- Carpeta independiente, como `caminos/`: funciona sola en `…/arqueologia/`. El enlace «Revista Tierra Santa» de arriba lleva a la portada del mismo idioma.
- Enlazada desde la portada de la revista (sección «Piedras que hablan», después de Santos Lugares), en los 4 idiomas.
- Diseño: los mismos colores y letras que la web (Taviraj y Montserrat, en `fuentes/`). Estilos en `css/arqueologia.css`.
- **Contenido**: los textos en español de cada artículo están en `herramientas/arqueologia.py`; sus traducciones, en
  `herramientas/arqueologia-traducciones.json` (inglés, italiano, portugués de Brasil). Para cambiar un texto o añadir un
  lugar: se edita el español en `arqueologia.py`, se pone su traducción en el `.json` y se ejecuta `py herramientas\arqueologia.py`.
  Rehace las páginas en los 4 idiomas; si falta alguna traducción, avisa de cuál y no toca nada.
- Idiomas: español en `arqueologia/`, y `arqueologia/en/`, `arqueologia/it/`, `arqueologia/pt-br/`. Selector ES · EN · IT · PT arriba y en el pie.
- **Cortes en 3D**: cada artículo muestra arriba (en el «escenario» fijo) el corte en 3D de su lugar, de la carpeta `corte-<lugar>/`, dentro de un marco; al bajar por el texto, el corte cambia a la época que se está leyendo, y un botón lo abre a pantalla completa. En el móvil el dedo desplaza la página (no gira la maqueta). Ver el `LEEME.md` de cada `corte-<lugar>/`.
- Imágenes y vídeos en `media/` (las imágenes por época ya no se usan en los artículos; siguen usándose en las tarjetas y en la portada) (compartidos por los 4 idiomas): `<lugar>-1…4.webp` (una por época, más su versión `-720`
  para el móvil), `tarjeta-<lugar>.webp`, `<lugar>.mp4` y `<lugar>-video.jpg`. **Los vídeos llevan los textos en español**
  (en las otras versiones se avisa).
- Todas las imágenes son recreaciones artísticas hipotéticas y van rotuladas así. Fuentes: Custodia de Tierra Santa y Studium Biblicum Franciscanum (ver la skill «arqueologia-tierra-santa»).
