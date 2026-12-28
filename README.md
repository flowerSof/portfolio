# Portafolio de Sofia Sharon Flores García

Abre [index.html](index.html) con doble clic. El mapa de la bahía de Chimbote, los diálogos del gatito, el buscador y las galerías funcionan desde el disco con JavaScript activado. Puedes recorrer el portafolio sin conexión. Los enlaces externos de las fichas requieren internet.

## Editar el portafolio

En Windows, haz doble clic en **Editar portafolio.cmd** dentro de la carpeta del repositorio. Necesitas Node.js 24 o posterior y, para publicar, Git. El editor abre el navegador y solo escucha en `127.0.0.1`. Mantén abierta la ventana de comandos mientras editas. Para iniciar el editor desde la terminal también puedes ejecutar `node _editor/servidor.mjs` y abrir la dirección que aparece.

1. Elige una de las seis secciones. Pulsa **+ Nueva** o busca una ficha existente para editarla.
2. En **Contenido**, completa el título y la descripción. Puedes añadir un subtítulo y el mensaje de Capuchino. En **Campos** escribe los detalles que quieras mostrar, como fecha, lugar, tecnologías o equipo.
3. En **Fotos**, añade imágenes JPG, PNG, WebP o AVIF de hasta 12 MB cada una. Puedes cambiar su orden, describirlas y ajustar el encuadre de la miniatura. Quitar una foto conserva su archivo. Viajes admite hasta cinco fotos por destino.
4. En **Enlaces**, añade el texto y la dirección completa de cada enlace. La primera ficha de **Sobre mí** también permite editar los perfiles. Revisa la vista previa mientras escribes.
5. Pulsa **Guardar ficha** o **Guardar cambios** y luego **Abrir ficha** para comprobarla en el portafolio. El editor escribe en `catalogo-pixel.js` y copia las fotos nuevas en `imagenes/`. Las fichas se agregan al final para mantener los enlaces existentes. Si ya tenías abierto el sitio, recárgalo.

### Subir los cambios a GitHub

Al guardar, los cambios quedan en la copia local y aparecen en GitHub Desktop. Puedes guardar varias fichas antes de publicar.

1. Pulsa **Publicar en GitHub**. Revisa los archivos y los commits locales pendientes que se enviarán a la rama `main` de `flowerSof/portfolio`. El catálogo se publica completo, incluidas otras fichas guardadas. Si es la primera publicación, incluye los cambios de visualización del sitio para que aparezcan los campos personalizados y enlaces. También puedes incluir el editor y sus instrucciones para conservarlos en GitHub.
2. Ajusta el título del commit y pulsa **Confirmar y subir**. Git usa la sesión configurada en el equipo. Si el envío falla después del commit, abre la revisión de nuevo para reintentarlo. Si hay cambios remotos, sincroniza primero la rama con GitHub Desktop.
3. Para terminar, cierra la ventana de comandos o pulsa Ctrl+C. El editor permanece separado del sitio público. Para probarlo en copias temporales del catálogo y repositorios locales, ejecuta `node --test _editor/pruebas.mjs`.

## Recorrer el mapa

Elige un punto del mapa. En pantallas estrechas también puedes tocar su nombre debajo del paisaje. La lupa de la cabecera busca en todas las fichas y el campo de cada destino filtra solo su lista. El buscador admite varias palabras y omite tildes y mayúsculas. La tabla muestra la distribución inicial.

| Destino | Punto del mapa | Fichas | Fragmento |
| --- | --- | ---: | --- |
| Proyectos | Taller en la arena | 24 | `#proyectos` |
| Logros | Mirador en las rocas de la izquierda | 6 | `#logros` |
| Eventos | Carpa en la playa | 17 | `#eventos` |
| Voluntariados | Estacas con cuerdas en la playa | 7 | `#voluntariado` |
| Viajes | Velero en la bahía | 7 | `#viajes` |
| Sobre mí | Arco de El Dorado | 2 | `#sobre-mi` |

- Las flechas de la galería o las teclas ← y → cambian de foto. La miniatura se recorta al marco. Pulsa la foto para verla completa. El visor indica las dimensiones en píxeles. Con **Tamaño original** puedes recorrer la imagen a escala 1:1. Pulsa **Ajustar foto** para verla completa y **×** o **Esc** para cerrar el visor.
- La flecha bajo el diálogo muestra otro mensaje del gatito. El altavoz activa o silencia los efectos de navegación, desactivados al iniciar.
- Usa **Atrás** para recuperar la lista filtrada, **Esc** para salir de la vista actual y la **×** o el nombre de Sofia para volver al mapa.

La ilustración de 1672 × 941 px muestra la costa curva de Chimbote, el rompeolas y el sol a la derecha de Isla Blanca. El mapa se ajusta al espacio entre la cabecera y el diálogo de Capuchino, con un ancho máximo de 2006 px. La función `fitPixelGrid` de `portfolio.js` ajusta la cuadrícula de píxeles cuadrados del mapa y de los juegos a la escala de la pantalla. Los seis marcadores usan coordenadas relativas a la ilustración, que puedes ajustar en `estilos.css`.

### Enlaces a fichas

La dirección conserva el destino, el número de ficha y, a partir de la segunda posición de la galería, el número de imagen. Los números empiezan en 1. Por ejemplo, [index.html#eventos/6](index.html#eventos/6) abre PERUMEC 2026 y [index.html#eventos/6/2](index.html#eventos/6/2) abre su segundo espacio. Al recargar se mantiene la selección.

Cuando el sitio esté publicado, copia la URL completa del navegador para compartir la ficha. Las direcciones locales que empiezan por `file://` solo funcionan en tu equipo.

La [investigación en la UC3M](index.html#proyectos/23) y la [representación de Emprende UNS](index.html#proyectos/24) están en Proyectos. Los enlaces antiguos de España redirigen a las nuevas fichas. El enlace conjunto de Toledo y Valencia abre Toledo. [Valencia](index.html#viajes/6) ya tiene su propio álbum.

## Sala de juegos

Baja desde el mapa o pulsa el mando para abrir la [sala de juegos](index.html#juegos). Cuando el diálogo del mapa sale de la pantalla, Capuchino aparece en la barra superior. Toca su comentario para leer otro. El altavoz controla el sonido de todo el sitio y **Portafolio** vuelve al mapa.

### [FlowerMe](index.html#flowerme)

1. Modifica el ramo de ejemplo o pulsa **Vaciar**. Toca una flor del catálogo para añadirla. Puedes repetir flores, combinar hasta 40 piezas y deshacer los cambios. En el móvil, recorre el catálogo con las flechas o desliza el dedo.
2. Arrastra una pieza sobre la mesa o selecciónala y usa las flechas del teclado. Los colores se aplican a la pieza seleccionada. Capuchino te cuenta qué simboliza cada flor en el juego.
3. Elige complementos, adornos, papel y lazo. Pulsa la tarjeta o **Nota y descarga** para escribir hasta 100 caracteres y añadir el nombre de la persona.
4. **Vista previa** muestra el resultado. Puedes incluir debajo del ramo una lista con los significados, una vez por cada variedad. **Descargar PNG** guarda la imagen en tu dispositivo.

El ramo y la dedicatoria se conservan mientras recorres el sitio. Al recargar la página se reinicia el juego. La imagen se genera en el navegador y no se envía a ningún servidor.

### [Pares de la bahía](index.html#pares)

Destapa dos cartas por intento. Si coinciden quedan descubiertas. Encuentra las seis parejas para completar la partida. **Reiniciar** mezcla las cartas y pone el contador a cero.

## Agregar fotos a Viajes

Hay cinco espacios por destino en [Arequipa](index.html#viajes/1), [Cusco](index.html#viajes/2), [Áncash](index.html#viajes/3), [Trujillo](index.html#viajes/4), [Madrid](index.html#viajes/5), [Valencia](index.html#viajes/6) y [Toledo](index.html#viajes/7).

1. Abre `index.html` directamente desde la carpeta del repositorio en Chrome o Edge de escritorio. El botón de carga solo aparece en la copia local cuando quedan espacios libres.
2. Entra en **Viajes**, abre el destino y pulsa **Añadir fotos**. Selecciona una o varias imágenes JPG, PNG, WebP o AVIF, hasta completar cinco.
3. Pulsa **Guardar en portfolio**. Cuando el navegador solicite acceso, elige la carpeta `portfolio` que contiene el archivo abierto y autoriza la escritura.
4. El sitio copia los originales con nombres nuevos en `imagenes/` y actualiza el bloque `fotosViajes` de `catalogo-pixel.js`. Revisa el álbum y recarga para comprobarlo. Los cambios quedan en tu equipo hasta que los subas al repositorio.

También puedes copiar tus imágenes en `imagenes/` y editar directamente el bloque `fotosViajes`. Por ejemplo, sustituye la línea de Cusco por `"cusco": ["cusco-1.jpg", "cusco-2.jpg"],`. Mantén el formato JSON del bloque, con comillas dobles y sin coma después del último elemento. Para quitar una foto, retira su referencia del álbum. Esto conserva el archivo en el disco.

## Editar fotos a mano sin el editor

1. Copia la foto en [imagenes/](imagenes/). Usa un nombre sencillo como `kuntur-equipo.jpg`. Respeta exactamente las mayúsculas y la extensión del archivo.
2. Abre [catalogo-pixel.js](catalogo-pixel.js) en un editor de texto y busca el título de la ficha. Mantén el formato JSON de los bloques de datos. Los cinco primeros campos de cada ficha son el título, el subtítulo, la descripción, la lista de fotos y el diálogo del gatito. Las dos listas opcionales siguientes corresponden a enlaces y campos personalizados.
3. Si todavía no tiene fotos, sustituye **solo el cuarto campo** `[]` por una lista como la siguiente. Los nombres del ejemplo se refieren a archivos que debes agregar.

   ```json
   [
     { "file": "kuntur-equipo.jpg", "alt": "Equipo de KUNTUR en el hackathon de Cusco" },
     { "file": "kuntur-panel.png", "alt": "Panel de monitoreo de electrobombas de KUNTUR" }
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
- [juegos.js](juegos.js) contiene los dos juegos y el catálogo floral. [arte-floral.js](arte-floral.js) dibuja las piezas, la mesa y la tarjeta. [juegos.css](juegos.css) define la barra, las portadas y los tableros.
- [imagenes/juegos.png](imagenes/juegos.png) reúne las dos portadas. La mitad superior corresponde a FlowerMe y la inferior a Pares de la bahía.
- [imagenes/](imagenes/) contiene `bahia-chimbote-pixel.png`, `gato-pixel.png`, `flor.svg` y las fotografías.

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
