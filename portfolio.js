"use strict";

const $ = selector => document.querySelector(selector);
const panel = $(".overlay");
const content = $("#body");
const section = $("#section");
const map = $(".map");
const sound = $("#sonido");
const gameSound = $("#game-sound");
gameSound.append(sound.querySelector("svg").cloneNode(true));
gameSound.title = sound.title;
const next = $("#next");
const pageTitle = document.title;

// Cada celda ocupa un número entero de píxeles físicos, incluso con zoom.
// El marco recorta la última fila o columna si el espacio no es múltiplo del paso.
function fitPixelGrid(grid, bounds, columns) {
  const ratio = window.devicePixelRatio || 1;
  const step = Math.max(1, Math.round(bounds.width * ratio / columns));
  const scale = step / ratio;
  const offset = px => Math.round(Math.round(px) * ratio) / ratio - Math.round(px);
  const x = offset(bounds.left);
  const y = offset(bounds.top);
  const width = Math.ceil((bounds.width - x) / scale);
  const height = Math.ceil((bounds.height - y) / scale);
  if (grid.width !== width) grid.width = width;
  if (grid.height !== height) grid.height = height;
  grid.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

function drawPixelImage(image, grid, columns, row = 0, rows = 1) {
  const cells = grid.getContext("2d");
  if (!cells) return;
  const frame = grid.parentElement;
  function render() {
    const bounds = frame.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !image.naturalWidth) return;
    fitPixelGrid(grid, bounds, columns);
    const h = image.naturalHeight / rows;
    cells.imageSmoothingEnabled = false;
    cells.drawImage(image, 0, row * h, image.naturalWidth, h, 0, 0, grid.width, grid.height);
  }
  if (!image.complete) image.addEventListener("load", render, {once: true});
  new ResizeObserver(render).observe(frame);
  window.addEventListener("resize", render);
}
drawPixelImage($(".world"), $(".pixel-map"), 400);

// En vertical, el punto del mapa y su nombre en la leyenda son el mismo enlace.
for (const pin of map.querySelectorAll(".pin")) {
  const marker = document.createElement("span");
  marker.className = "marker";
  marker.append(pin.querySelector("svg").cloneNode(true));
  pin.append(marker);
}

let returnFocus;
let audio;
let changePhoto;
let pendingList;

// Efectos cortos sintetizados solo después de pulsar el altavoz.
if (!window.AudioContext) sound.hidden = gameSound.hidden = true;
function chime(notes) {
  if (sound.getAttribute("aria-pressed") !== "true") return;
  notes.forEach((frequency, index) => {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + index * 0.08;
    tone.type = "triangle";
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.045, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.25);
  });
}

gameSound.onclick = sound.onclick = () => {
  const on = sound.getAttribute("aria-pressed") !== "true";
  if (on) {
    audio ??= new AudioContext();
    audio.resume();
  }
  for (const control of [sound, gameSound]) {
    control.setAttribute("aria-pressed", String(on));
    control.title = on ? "Desactivar sonidos" : "Activar sonidos";
  }
  chime([523, 659, 784]);
};

function dialogue(lines) {
  let current = 0;
  $("#speech").textContent = lines[0];
  $("#speech").scrollTop = 0;
  next.onclick = () => {
    current = (current + 1) % lines.length;
    $("#speech").textContent = lines[current];
    $("#speech").scrollTop = 0;
    chime([784]);
  };
}

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function normalize(text) {
  return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function showList(key) {
  content.replaceChildren($("#list-template").content.cloneNode(true));
  const input = $(".search input");
  const rows = $(".rows");
  const global = key === "buscar";
  const destinations = global ? Object.keys(catalogo) : [key];
  input.placeholder = global ? "Buscar en todo" : "Buscar en la sección";
  input.setAttribute("aria-label", global ? "Buscar en todo el portafolio" : "Buscar en esta sección");
  input.value = history.state?.query || "";

  function filter() {
    const terms = normalize(input.value.trim()).split(/\s+/);
    rows.replaceChildren();
    for (const destination of destinations) {
      const [title, , records] = catalogo[destination];
      records.forEach(([name, meta, description, , , links = [], fields = []], index) => {
        const related = destination === "sobre-mi" && index === 0 ? perfiles : links;
        const searchable = normalize([title, name, meta, description, ...fields.flat(), ...related.map(link => link[0])].join(" "));
        if (!terms.every(term => searchable.includes(term))) return;

        const row = document.createElement("li");
        const link = document.createElement("a");
        link.className = "row";
        link.href = "#" + destination + "/" + (index + 1);
        link.append(textElement("strong", name), textElement("small", global ? title + " · " + meta : meta));
        link.onclick = event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          // El historial de la lista conserva el filtro y la posición al abrir una ficha.
          history.replaceState({ query: input.value, scroll: rows.scrollTop, item: link.hash }, "");
          pendingList = key;
        };
        row.append(link);
        rows.append(row);
      });
    }
    const count = rows.childElementCount;
    $(".count").textContent = count + (count === 1 ? " ficha" : " fichas");
    $(".empty").hidden = count > 0;
    rows.scrollTop = 0;
  }

  input.oninput = () => {
    filter();
    history.replaceState({ query: input.value }, "");
  };
  filter();
  rows.scrollTop = history.state?.scroll || 0;
  const previous = Array.from(rows.querySelectorAll("a")).find(link => link.hash === history.state?.item);
  const focus = previous || (global || matchMedia("(pointer: fine)").matches ? input : section);
  focus.focus({ preventScroll: true });
  dialogue([global ? guia.buscar : catalogo[key][1], guia.lista]);
}

// El visor empieza con la imagen completa. El modo 1:1 permite recorrer archivos grandes.
const viewer = $("#viewer");
const original = $(".full-photo img");
const zoom = $("#zoom");

function setZoom(enabled) {
  viewer.classList.toggle("original", enabled);
  zoom.setAttribute("aria-pressed", String(enabled));
  zoom.textContent = enabled ? "Ajustar foto" : "Tamaño original";
  const frame = $(".full-photo");
  frame.scrollLeft = enabled ? (frame.scrollWidth - frame.clientWidth) / 2 : 0;
  frame.scrollTop = enabled ? (frame.scrollHeight - frame.clientHeight) / 2 : 0;
}

function showPhoto(img) {
  original.src = img.src;
  original.alt = img.alt;
  $("#dimensions").textContent = img.naturalWidth + " × " + img.naturalHeight + " px";
  setZoom(false);
  viewer.showModal();
  $("#viewer .close").focus({ preventScroll: true });
}

zoom.onclick = () => setZoom(!viewer.classList.contains("original"));
original.onclick = zoom.onclick;
$("#viewer .close").onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer || event.target === $(".full-photo")) viewer.close();
};

const travelSlots = 5;
let projectFolder;

// Solo en la copia local. La carpeta y las fotos se eligen en el navegador.
async function writeFile(handle, data) {
  const stream = await handle.createWritable();
  try {
    await stream.write(data);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
}

async function saveTripPhotos(slug, files, additions) {
  projectFolder ??= await window.showDirectoryPicker({ mode: "readwrite" });
  const folderName = decodeURIComponent(location.pathname.split("/").at(-2));
  if (projectFolder.name !== folderName) throw new Error("wrong-folder");
  const images = await projectFolder.getDirectoryHandle("imagenes");
  const handle = await projectFolder.getFileHandle("catalogo-pixel.js");
  const catalogFile = await handle.getFile();
  const source = await catalogFile.text();
  const block = /^const fotosViajes = (\{[\s\S]*?^\});/m.exec(source);
  const albums = block && JSON.parse(block[1]);
  if (!albums || JSON.stringify(albums[slug]) !== JSON.stringify(files)) {
    throw new Error("album-changed");
  }

  // Se copian los originales sin recortarlos y con nombres independientes.
  const entries = [];
  for (const file of additions) {
    const extension = file.type.split("/")[1];
    const name = slug + "-" + crypto.randomUUID() + "." + extension;
    await writeFile(await images.getFileHandle(name, { create: true }), file);
    entries.push(name);
  }
  albums[slug].push(...entries);
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  const json = JSON.stringify(albums, null, 2).replaceAll("\n", newline);
  if ((await handle.getFile()).lastModified !== catalogFile.lastModified) throw new Error("album-changed");
  await writeFile(handle, source.replace(block[1], () => json));
  files.push(...entries);
}

function prepareUpload(files, onSaved) {
  const upload = $(".upload");
  const input = $(".upload input");
  const button = $(".add-photos");
  const message = $(".upload p");
  const slug = Object.keys(fotosViajes).find(id => fotosViajes[id] === files);
  if (!slug || location.protocol !== "file:" || files.length >= travelSlots) return;
  upload.hidden = false;
  if (!window.showDirectoryPicker) {
    button.hidden = true;
    message.textContent = "Para añadir fotos, abre este archivo en Chrome o Edge, o edita catalogo-pixel.js.";
    return;
  }

  let selected = [];
  input.onchange = () => {
    const batch = Array.from(input.files);
    const available = travelSlots - files.length;
    if (!batch.length) return;
    if (batch.length > available || batch.some(file => !/^image\/(jpeg|png|webp|avif)$/.test(file.type))) {
      message.textContent = "Selecciona hasta " + available + " archivos JPG, PNG, WebP o AVIF.";
      input.value = "";
      return;
    }
    selected = batch;
    button.textContent = "Guardar en portfolio (" + batch.length + ")";
    message.textContent = "Elige la carpeta del sitio para copiar las fotos a imagenes/ y actualizar catalogo-pixel.js.";
  };
  button.onclick = async () => {
    if (!selected.length) return input.click();
    button.disabled = true;
    const first = files.length;
    try {
      await saveTripPhotos(slug, files, selected);
      if (!upload.isConnected) return;
      onSaved(first);
      button.hidden = files.length >= travelSlots;
      message.textContent = "Fotos guardadas en el proyecto local.";
    } catch (error) {
      projectFolder = null;
      message.textContent = error.name === "AbortError" ? "Selección cancelada."
        : error.message === "album-changed" ? "El catálogo cambió. Recarga la página antes de añadir fotos."
        : "No se pudo guardar. Selecciona la carpeta que contiene index.html y permite la escritura.";
    } finally {
      input.value = "";
      selected = [];
      button.disabled = false;
      button.textContent = "Añadir fotos";
    }
  };
}

function showGallery(key, number, media, title, position) {
  const files = Array.isArray(media) ? media : media ? [media] : [];
  const length = Math.max(key === "viajes" ? travelSlots : 3, files.length);
  const slot = $(".image-slot");
  const gallery = $(".gallery");
  gallery.classList.toggle("has-photos", files.length > 0);
  let page = position >= 1 && position <= length ? position - 1 : 0;

  function draw() {
    const file = files[page];
    slot.replaceChildren();
    $(".controls span").textContent = (page + 1) + " / " + length;
    if (!file) {
      slot.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 20" fill="currentColor">
        <path fill-rule="evenodd" d="M1 1h22v18H1zm2 2v14h18V3z"/>
        <path d="M5 14h2v-2h2v-2h2V8h2v2h2v2h2v2h2v1H5zM5 5h3v3H5z"/>
      </svg><p>Espacio para una foto</p>`;
      return;
    }

    const button = document.createElement("button");
    button.className = "photo";
    button.type = "button";
    button.title = "Ampliar foto";
    button.setAttribute("aria-haspopup", "dialog");
    const img = new Image();
    img.alt = file.alt || title + " · Foto " + (page + 1);
    if (file.position) img.style.objectPosition = file.position;
    img.onerror = () => {
      if (slot.contains(img)) slot.replaceChildren(textElement("p", "No se pudo cargar esta foto."));
    };
    img.src = "imagenes/" + (typeof file === "string" ? file : file.file);
    button.setAttribute("aria-label", "Ampliar foto. " + img.alt);
    button.append(img);
    button.onclick = () => {
      if (img.naturalWidth) showPhoto(img);
    };
    slot.append(button);
  }

  changePhoto = step => {
    page = (page + step + length) % length;
    // Las flechas no crean pasos adicionales al volver con el navegador.
    const hash = "#" + key + "/" + number + (page ? "/" + (page + 1) : "");
    history.replaceState(history.state, "", hash);
    draw();
    chime([659]);
  };
  if (key === "viajes") {
    prepareUpload(files, first => {
      gallery.classList.add("has-photos");
      changePhoto(first - page);
    });
  }
  $(".controls button:first-child").onclick = () => changePhoto(-1);
  $(".controls button:last-child").onclick = () => changePhoto(1);
  draw();
}

function showEntry(key, number, position) {
  const [title, , records] = catalogo[key];
  const [name, meta, description, photos, line, links = [], fields = []] = records[number - 1];
  content.replaceChildren($("#entry-template").content.cloneNode(true));
  if (pendingList) history.replaceState({ from: pendingList }, "");
  const from = history.state?.from;
  const back = $(".back");
  back.href = "#" + (from || key);
  $(".back span").textContent = from === "buscar" ? "Volver a la búsqueda" : "Volver a " + title;
  if (from) {
    back.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.back();
    };
  }

  document.title = name + " · Sofia Flores";
  $(".entry h3").textContent = name;
  $(".meta").textContent = meta;
  if (fields.length) {
    const list = document.createElement("dl");
    list.className = "entry-fields";
    for (const [label, value] of fields) list.append(textElement("dt", label), textElement("dd", value));
    $(".meta").after(list);
  }
  $(".description").textContent = description;
  for (const [label, url] of key === "sobre-mi" && number === 1 ? perfiles : links) {
    if (!/^https?:\/\//i.test(url)) continue;
    const link = textElement("a", label + " ↗");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    $(".profile-links").append(link);
  }
  dialogue([line || name, photos?.length ? guia.ampliar : guia.galeria]);
  showGallery(key, number, photos, name, position);
  $(".entry h3").focus({ preventScroll: true });
}

function readRoute() {
  if (viewer.open) viewer.close();
  // Enlaces anteriores a la separación de España en proyectos y viajes.
  const legacy = /^#espana(?:\/([123])(?:\/([1-9]\d*))?)?$/.exec(location.hash);
  if (legacy) {
    const paths = ["viajes", "proyectos/23", "proyectos/24", "viajes/7"];
    const photo = legacy[2] ? "/" + legacy[2] : "";
    history.replaceState(history.state, "", "#" + paths[legacy[1] || 0] + photo);
  }
  const route = /^#([a-z-]+)(?:\/([1-9]\d*)(?:\/([1-9]\d*))?)?$/.exec(location.hash);
  const key = route?.[1];
  const number = Number(route?.[2]);
  const destination = Object.hasOwn(catalogo, key) ? catalogo[key] : null;
  const open = Boolean(destination || key === "buscar");
  panel.hidden = !open;
  map.inert = open;
  changePhoto = null;
  document.title = pageTitle;

  if (open) {
    returnFocus = destination ? map.querySelector('a[href="#' + key + '"]') : $("#buscador");
    section.textContent = destination ? destination[0] : "Buscar";
    $("#section-icon").setAttribute("href", "#ico-" + key);
    document.title = section.textContent + " · Sofia Flores";
    content.scrollTop = 0;
    if (destination?.[2][number - 1]) showEntry(key, number, Number(route[3]));
    else showList(key);
    chime([523, 784]);
  } else {
    content.replaceChildren();
    dialogue(guia.mapa);
    if (key === "mapa") returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
    chime([659, 523]);
  }
  pendingList = null;
}

panel.onclick = event => {
  if (event.target === panel) location.hash = "mapa";
};
document.addEventListener("keydown", event => {
  if (viewer.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape" && !panel.hidden) {
    if (event.target.type === "search" && event.target.value) return;
    else if ($(".back")) $(".back").click();
    else location.hash = "mapa";
  }
  if (changePhoto && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    changePhoto(event.key === "ArrowRight" ? 1 : -1);
  }
});
window.addEventListener("hashchange", readRoute);
readRoute();
