# Revista Tierra Santa · web nueva — instrucciones para Claude

Actualizado: 30/11/2026. Lee esto antes de tocar nada. El historial detallado (qué se hizo y por qué) está en
`LEEME.md`; las comprobaciones hechas, en `GATES.md`.

## Qué es esta carpeta

Es el proyecto **vivo** de la web nueva de la Revista Tierra Santa (rediseño de revistatierrasanta.com).
HTML + CSS + JavaScript **sin compilar**, más unas herramientas en Python solo con la biblioteca estándar.

- Publicada en GitHub Pages: repositorio `fjpereirag/revista-tierra-santa` →
  https://fjpereirag.github.io/revista-tierra-santa/
- La web **oficial sigue en WordPress** (tema YOOtheme). La portada nueva llega a ella con el plugin de
  `wordpress/` (ver `wordpress/LEEME-plugin-wordpress.txt`); no se sustituye la web oficial.
- Contenido real de la revista (textos, noticias, precios, portadas, contacto, datos bancarios): no inventar nada.

## Reglas

1. **Cambia solo lo que Fj pida expresamente**, y solo eso. No reescribas, «mejores», reformatees ni regeneres lo demás.
2. **No conviertas el proyecto** a otra cosa (React, Vite, npm, Tailwind…) ni añadas dependencias o servicios de pago.
3. **No borres archivos** sin preguntar, aunque parezcan sin uso.
4. **Solo se edita la versión española.** `en/`, `it/` y `pt-br/` se generan; no las edites a mano.
5. **No edites a mano** en `index.html` las zonas de noticias, teletipo, «Lo último» y el contador de la hemeroteca:
   las rehace `herramientas/portada.py` a partir de `datos/noticias.json`. Cambia los datos, no el HTML generado.
6. **Contraseñas y tokens** (GitHub, FTP, WordPress) viven en `%APPDATA%\PanelRevistaTierraSanta\ajustes.json`,
   fuera de esta carpeta. Nunca los escribas dentro de la carpeta ni en ningún archivo que se suba.
7. Antes de dar algo por terminado, **compruébalo** (ver «Cómo comprobar») y explica a Fj, sin tecnicismos, qué cambió.
8. Cuando cambies algo importante, **añade una entrada breve en `LEEME.md`** y, si cambia algo de estas reglas
   o de la estructura, actualiza también este archivo.

## Cómo arrancarla

- La web: doble clic en `ABRIR-WEB.bat` (o `py servir.py 4360`) → http://localhost:4360.
  No funciona abriendo `index.html` con doble clic (usa módulos de JavaScript). Si se ve algo viejo: Ctrl+Shift+R.
- El panel: doble clic en `ACTUALIZAR-WEB.bat` → http://localhost:4361/panel/ (no cerrar la ventana negra).

## Qué hay en cada sitio

| Ruta | Qué es |
|---|---|
| `index.html` | Portada en español, con todos los textos fijos |
| `css/tierra.css`, `css/fuentes.css`, `fonts/` | Diseño y letras (Taviraj y Montserrat, en local) |
| `js/tierra.js` | Entrada, cabecera, menú del móvil, apariciones, teletipo, tarjetas de suscripción, cursor, copiar IBAN |
| `js/relieve.js` | Banda de Jerusalén en relieve 3D (WebGL propio; `img/marca/banner-jerusalen*.`) |
| `js/hemeroteca.js`, `js/hemeroteca-datos.js` | Hemeroteca: estantería con todos los números; portadas en `img/hemeroteca/` |
| `js/idioma.js` | Textos del JavaScript en los 4 idiomas, selector ES·EN·IT·PT y filtros por idioma |
| `vendor/lenis.mjs` | Desplazamiento suave (Lenis, MIT), en local |
| `en/`, `it/`, `pt-br/` | Versiones traducidas: **se generan**, no se editan |
| `actualidad/` | Página de cada noticia y listado (`actualidad/?l=es&n=…`) |
| `noticias/` | Páginas propias de noticias creadas con el panel (y sus copias en `en/noticias/`, etc.) |
| `santuarios/` | Apartado de los santuarios custodiados por los franciscanos (4 idiomas; datos en `santuarios/js/datos.js`, traducciones en `santuarios/js/idiomas/`). Incluye `santuarios/historia-sepulcro/` |
| `caminos/` | «Caminos hacia Dios»: atlas de caminos bíblicos sobre el mapa. Carpeta independiente; ver `caminos/LEEME.md` (contenido en `caminos/js/datos.js`). Enlazado desde la portada |
| `datos/noticias.json` | Las noticias (y su idioma y traducciones) que gestiona el panel |
| `datos/subido-github.json` | Lo que ya se subió a GitHub (lo usa el panel; no tocar) |
| `herramientas/panel.py`, `panel/index.html` | Servidor y pantalla del panel |
| `herramientas/portada.py` | Rehace las zonas generadas de la portada y las versiones traducidas |
| `herramientas/conexiones.py` | Subidas: GitHub (API), FTP/FTPS (`public_html`), WordPress (API REST) |
| `herramientas/traducciones.json` | Traducciones fijas de la portada (menú, Quiénes somos, suscripciones, pie…) |
| `herramientas/idiomas.py` | Genera y comprueba las versiones traducidas |
| `wordpress/` | Plugin `tierra-santa-portada.zip` para llevar la portada nueva a la web oficial |
| `copias/` | Copias que guarda el panel antes de cada cambio («Deshacer»). **No se suben** |
| `para-subir/` | Lo que prepara «Subir a mano». **No se sube** como carpeta propia |
| `Nueva-web-Revista-Tierra-Santa.pdf` | Presentación del proyecto |
| `MANIFIESTO-SHA256.txt` | Huellas del 27/11/2026 (versión inicial). **Ya no sirve para comprobar**: la web ha cambiado desde entonces |

## Idiomas

- Español en la raíz; inglés, italiano y portugués de Brasil en `en/`, `it/`, `pt-br/`.
- Si cambias un texto fijo de `index.html`, añade su traducción en `herramientas/traducciones.json` y regenera.
- Santuarios y Caminos llevan sus propias traducciones dentro de su carpeta (`js/idiomas/`).
- Cada noticia y cada revista llevan su idioma; la web filtra con los botones Todos · ES · EN · IT · PT.

## El panel (para personas sin conocimientos técnicos)

1. Buscar novedades en revistatierrasanta.com · 2. Noticias (título, fecha, foto, entradilla, texto, imágenes
adjuntas hasta 20, idioma, traducciones) · 3. Revistas (portada, meses, año, idioma) · 4. Subir (GitHub en un solo
commit / FTP del servidor / a mano) · 5. Conexiones.
- Máximo **8 noticias** en portada (2 grandes + 4 pequeñas; las 8 en el teletipo). Al añadir una, sale la más antigua.
- El panel solo muestra las **2 últimas revistas**; la hemeroteca completa sigue entera.
- «Publicarla también en WordPress» crea o actualiza la entrada; quitarla de portada no la borra de WordPress.
- Si cambias el panel, no rompas esto: lo usará gente sin conocimientos técnicos.

## Cómo comprobar

- `py herramientas/idiomas.py --comprueba` → 0 textos pendientes en los 3 idiomas.
- Abrir http://localhost:4360 y también `/en/`, `/it/`, `/pt-br/`, a ancho de ordenador y de móvil (≈390 px):
  arranca la entrada, se ven las imágenes, funciona el menú del móvil, la hemeroteca enseña portadas,
  y la consola del navegador **no tiene errores**.
- Si tocas el panel: añadir y quitar una noticia de prueba, y «Deshacer».

## Qué debe verse en la portada (de arriba abajo)

1. Entrada: la cruz de Jerusalén se dibuja, los años corren de 1921 a hoy y el telón crema se abre con una línea dorada.
2. Cabecera: logo, menú, selector de idioma y botón Suscripciones.
3. Banda de Jerusalén en relieve 3D y teletipo rojo «Última hora».
4. Actualidad: 2 noticias grandes + 4 pequeñas, columna de donación y enlaces de interés.
5. Franja «¡Deja tu huella en Tierra Santa!».
6. Quiénes somos (sello que gira, equipo con fotos).
7. Hemeroteca como estantería, con filtro por idioma; cada portada abre la página oficial de ese número.
8. Suscripciones: tarjetas 3D (socio delante, billete del sorteo detrás) y selector Amigo · Benefactor · Ordinaria · Protector.
9. Contacta con nosotros: formulario (abre el correo del visitante), dirección, mapa y datos legales.
10. Pie con datos bancarios, «Copiar IBAN», silueta de Jerusalén y «Tierra Santa» en grande.
Además, enlaces a los apartados Santuarios y Caminos hacia Dios.

## Pendiente (no lo hagas sin que Fj lo pida)

- Subida real por FTP al servidor de la revista y publicación real en WordPress: faltan los accesos (los dará Fj).
- Instalar el plugin en WordPress: lo hace quien administra esa web.
- `noticias/2026-11-27-sghkjhkjdkgjshdjkgax.html` es una noticia de prueba que ya no está en portada; preguntar a Fj antes de borrarla.
- `caminos/LEEME.md` dice que aún no está enlazada desde la portada; ya lo está.
