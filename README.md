# Portafolio de Sofía Sharon Flores García

Abre [index.html](index.html) con doble clic. El mapa de Áncash, los diálogos del gatito, el buscador y las galerías funcionan desde el disco con JavaScript activado. No se necesitan instalaciones, servidor, compilación, claves ni conexión a internet. Solo los enlaces a LinkedIn y GitHub llevan a otros sitios.

## Recorrer el mapa

Elige un punto del mapa. En vertical también puedes tocar su nombre debajo del paisaje. La lupa de la cabecera busca en las 57 fichas y el campo de cada destino filtra solo su lista. El buscador admite varias palabras y omite tildes y mayúsculas.

| Destino | Fichas | Fragmento |
| --- | ---: | --- |
| Proyectos | 22 | `#proyectos` |
| Logros | 6 | `#logros` |
| Eventos | 17 | `#eventos` |
| Voluntariados | 7 | `#voluntariado` |
| Pasantía en España | 3 | `#espana` |
| Sobre mí | 2 | `#sobre-mi` |

- Las flechas de la galería o las teclas ← y → cambian de foto. Pulsa una imagen para ampliarla y vuelve a pulsarla para reducirla.
- La flecha bajo el diálogo muestra otro mensaje del gatito. El altavoz activa o silencia los efectos de navegación, desactivados al iniciar.
- Usa **Atrás** para recuperar la lista filtrada, **Esc** para salir de la vista actual y la **×** o el nombre de Sofía para volver al mapa.

### Enlaces a fichas

La dirección conserva el destino, el número de ficha y, a partir de la segunda posición de la galería, el número de imagen. Los números empiezan en 1. Por ejemplo, [index.html#eventos/6](index.html#eventos/6) abre PERUMEC 2026 y [index.html#eventos/6/2](index.html#eventos/6/2) abre su segundo espacio. Al recargar se mantiene la selección.

Cuando el sitio esté publicado, copia la URL completa del navegador para compartir la ficha. Las direcciones locales que empiezan por `file://` solo funcionan en tu equipo.

## Agregar fotos

1. Copia la foto en [imagenes/](imagenes/). Usa un nombre sencillo como `kuntur-equipo.jpg`. Respeta exactamente las mayúsculas y la extensión del archivo.
2. Abre [catalogo-pixel.js](catalogo-pixel.js) en un editor de texto y busca el título de la ficha. Los cinco campos de cada ficha son el título, el subtítulo, la descripción, la lista de fotos y el diálogo del gatito.
3. Si todavía no tiene fotos, sustituye **solo el cuarto campo** `[]` por una lista como la siguiente. Los nombres del ejemplo se refieren a archivos que debes agregar.

   ```js
   [
     { file: "kuntur-equipo.jpg", alt: "Equipo de KUNTUR en el hackathon de Cusco" },
     { file: "kuntur-panel.png", alt: "Panel de monitoreo de electrobombas de KUNTUR" }
   ]
   ```

4. Si ya tiene fotos, añade un objeto más dentro de la misma lista, separado por una coma. En `file` escribe solo el nombre del archivo, sin `imagenes/`. En `alt` describe brevemente lo que se ve.
5. Guarda el archivo en UTF-8, recarga la página y abre la ficha. Comprueba la imagen completa y recorre la galería con ambas flechas.

Cada galería ofrece al menos tres posiciones. Las que están libres se muestran como espacios para fotos. Si agregas más de tres imágenes, la galería crece automáticamente. Las cuatro fotos iniciales están en [Logros](index.html#logros/1), [Eventos](index.html#eventos/6), [Pasantía en España](index.html#espana/1) y [Sobre mí](index.html#sobre-mi/2).

## Mantener el sitio

- [catalogo-pixel.js](catalogo-pixel.js) contiene las fichas, los diálogos y los enlaces de perfil. Añade fichas al final de su sección para conservar la numeración de los enlaces compartidos. Los aportes en organizaciones se presentan en Proyectos.
- [index.html](index.html) contiene el mapa, los iconos y las plantillas de las listas y galerías.
- [estilos.css](estilos.css) controla el diseño para escritorio y móvil. La tipografía pixelada local está en `sierra-pixel.woff`.
- [portfolio.js](portfolio.js) controla las rutas, la búsqueda, el historial, la galería, el diálogo y los efectos de sonido locales.
- [imagenes/](imagenes/) contiene `mapa-pixel.png`, `gato-pixel.png` y las fotografías.

## Configurar Vercel

Cuando decidas publicarlo, sube el contenido a GitHub con `index.html` en la raíz de `portfolio`. Importa ese repositorio en Vercel y revisa los siguientes ajustes antes de iniciar el despliegue.

| Campo | Valor |
| --- | --- |
| Root Directory | `.` (raíz del repositorio) |
| Framework Preset | `Other` |
| Build Command | Activa **Override** y deja el campo vacío |
| Output Directory | `.` |
| Variables de entorno | Ninguna |

El proyecto se sirve directamente desde la raíz. Después de conectar GitHub, los cambios que subas a la rama configurada para producción generarán nuevos despliegues. Consulta la [guía oficial de Vercel para omitir la compilación](https://vercel.com/docs/builds/configure-a-build#skip-build).
