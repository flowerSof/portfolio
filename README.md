# Portafolio de Sofia Sharon Flores García

Abre [index.html](index.html) con doble clic. El mapa de Áncash, los diálogos del gatito, el buscador y las galerías funcionan desde el disco con JavaScript activado. No se necesitan instalaciones, servidor, compilación, claves ni conexión a internet. Solo los enlaces a LinkedIn y GitHub llevan a otros sitios.

## Recorrer el mapa

Elige un punto del mapa. En vertical también puedes tocar su nombre debajo del paisaje. La lupa de la cabecera busca en las 63 fichas y el campo de cada destino filtra solo su lista. El buscador admite varias palabras y omite tildes y mayúsculas.

| Destino | Fichas | Fragmento |
| --- | ---: | --- |
| Proyectos | 24 | `#proyectos` |
| Logros | 6 | `#logros` |
| Eventos | 17 | `#eventos` |
| Voluntariados | 7 | `#voluntariado` |
| Viajes | 7 | `#viajes` |
| Sobre mí | 2 | `#sobre-mi` |

- Las flechas de la galería o las teclas ← y → cambian de foto. La miniatura se recorta al marco. Pulsa la foto para verla completa. El visor indica las dimensiones en píxeles. Con **Tamaño original** puedes recorrer la imagen a escala 1:1. Pulsa **Ajustar foto** para verla completa y **×** o **Esc** para cerrar el visor.
- La flecha bajo el diálogo muestra otro mensaje del gatito. El altavoz activa o silencia los efectos de navegación, desactivados al iniciar.
- Usa **Atrás** para recuperar la lista filtrada, **Esc** para salir de la vista actual y la **×** o el nombre de Sofia para volver al mapa.

En escritorio, el mapa parte de 1672 × 941 px y puede crecer hasta el 120 % (aproximadamente 2006 × 1129 px), siempre en la misma proporción. Las ventanas pequeñas recortan los bordes sin ocultar los destinos.

Cuando la ventana supera el tamaño original, la flor, el nombre y los controles pasan a una franja morada encima del paisaje. Si hay suficiente altura, los seis iconos del mapa se acompañan de botones debajo, como en móvil. Los márgenes usan el fondo de [estrellas pixeladas](imagenes/estrellas.svg). La flor de la cabecera y de la pestaña usa [imagenes/flor.svg](imagenes/flor.svg).

### Enlaces a fichas

La dirección conserva el destino, el número de ficha y, a partir de la segunda posición de la galería, el número de imagen. Los números empiezan en 1. Por ejemplo, [index.html#eventos/6](index.html#eventos/6) abre PERUMEC 2026 y [index.html#eventos/6/2](index.html#eventos/6/2) abre su segundo espacio. Al recargar se mantiene la selección.

Cuando el sitio esté publicado, copia la URL completa del navegador para compartir la ficha. Las direcciones locales que empiezan por `file://` solo funcionan en tu equipo.

La [investigación en la UC3M](index.html#proyectos/23) y la [representación de Emprende UNS](index.html#proyectos/24) están en Proyectos. Los enlaces antiguos de España redirigen a las nuevas fichas. El enlace conjunto de Toledo y Valencia abre Toledo. [Valencia](index.html#viajes/6) ya tiene su propio álbum.

## Agregar fotos a Viajes

Hay cinco espacios por destino en [Arequipa](index.html#viajes/1), [Cusco](index.html#viajes/2), [Áncash](index.html#viajes/3), [Trujillo](index.html#viajes/4), [Madrid](index.html#viajes/5), [Valencia](index.html#viajes/6) y [Toledo](index.html#viajes/7).

1. Abre `index.html` directamente desde la carpeta del repositorio en Chrome o Edge de escritorio. El botón de carga solo aparece en la copia local cuando quedan espacios libres.
2. Entra en **Viajes**, abre el destino y pulsa **Añadir fotos**. Selecciona una o varias imágenes JPG, PNG, WebP o AVIF, hasta completar cinco.
3. Pulsa **Guardar en portfolio**. Cuando el navegador solicite acceso, elige la carpeta `portfolio` que contiene el archivo abierto y autoriza la escritura.
4. El sitio copia los originales con nombres nuevos en `imagenes/` y actualiza el bloque `fotosViajes` de `catalogo-pixel.js`. Revisa el álbum y recarga para comprobarlo. Los cambios quedan en tu equipo hasta que los subas al repositorio.

También puedes copiar tus imágenes en `imagenes/` y editar directamente el bloque `fotosViajes`. Por ejemplo, sustituye la línea de Cusco por `"cusco": ["cusco-1.jpg", "cusco-2.jpg"],`. Mantén el formato JSON del bloque, con comillas dobles y sin coma después del último elemento. Para quitar una foto, retira su referencia del álbum. Esto conserva el archivo en el disco.

## Agregar fotos a las demás fichas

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

Fuera de Viajes, cada galería muestra al menos tres posiciones y crece si agregas más imágenes. Puedes incluir `"position": "50% 35%"` junto con `file` y `alt` para ajustar el encuadre de la miniatura. La primera cifra marca la posición horizontal y la segunda la vertical. Las cuatro fotos iniciales están en [Logros](index.html#logros/1), [Eventos](index.html#eventos/6), [Proyectos](index.html#proyectos/23) y [Sobre mí](index.html#sobre-mi/2).

## Mantener el sitio

- [catalogo-pixel.js](catalogo-pixel.js) contiene las fichas, los diálogos y los enlaces de perfil. Añade fichas al final de su sección para conservar la numeración de los enlaces compartidos. Los aportes en organizaciones se presentan en Proyectos.
- [index.html](index.html) contiene el mapa, los iconos y las plantillas de las listas y galerías.
- [estilos.css](estilos.css) controla el diseño para escritorio y móvil. La tipografía pixelada local está en `sierra-pixel.woff`.
- [portfolio.js](portfolio.js) controla las rutas, la búsqueda, el historial, la galería, el diálogo y los efectos de sonido locales.
- [imagenes/](imagenes/) contiene `mapa-pixel.png`, `gato-pixel.png`, `flor.svg` y las fotografías.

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
