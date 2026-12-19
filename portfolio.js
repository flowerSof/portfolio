"use strict";

const $ = selector => document.querySelector(selector);
const panel = $(".overlay");
const content = $("#body");
const section = $("#section");
const map = $(".map");
const sound = $("#sonido");
const next = $("#next");
const pageTitle = document.title;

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
if (!window.AudioContext) sound.hidden = true;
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

sound.onclick = () => {
  const on = sound.getAttribute("aria-pressed") !== "true";
  if (on) {
    audio ??= new AudioContext();
    audio.resume();
  }
  sound.setAttribute("aria-pressed", String(on));
  sound.title = on ? "Desactivar sonidos" : "Activar sonidos";
  chime([523, 659, 784]);
};

function dialogue(lines) {
  let current = 0;
  $("#speech").textContent = lines[0];
  next.onclick = () => {
    current = (current + 1) % lines.length;
    $("#speech").textContent = lines[current];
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
      records.forEach(([name, meta, description], index) => {
        const searchable = normalize([title, name, meta, description].join(" "));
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

function showGallery(key, number, media, title, position) {
  const files = Array.isArray(media) ? media : media ? [media] : [];
  const length = Math.max(3, files.length);
  const slot = $(".image-slot");
  const gallery = $(".gallery");
  gallery.classList.toggle("has-photos", files.length > 0);
  let page = position >= 1 && position <= length ? position - 1 : 0;

  function draw() {
    const file = files[page];
    gallery.classList.remove("expanded");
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
    button.setAttribute("aria-pressed", "false");
    const img = new Image();
    img.alt = file.alt || title;
    img.onerror = () => {
      if (slot.contains(img)) slot.replaceChildren(textElement("p", "No se pudo cargar esta foto."));
    };
    img.src = "imagenes/" + (typeof file === "string" ? file : file.file);
    button.setAttribute("aria-label", "Ampliar foto. " + img.alt);
    button.append(img);
    button.onclick = () => {
      const expanded = gallery.classList.toggle("expanded");
      button.setAttribute("aria-pressed", String(expanded));
      button.title = expanded ? "Reducir foto" : "Ampliar foto";
      button.setAttribute("aria-label", button.title + ". " + img.alt);
      button.scrollIntoView({ block: "nearest" });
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
  $(".controls button:first-child").onclick = () => changePhoto(-1);
  $(".controls button:last-child").onclick = () => changePhoto(1);
  draw();
}

function showEntry(key, number, position) {
  const [title, , records] = catalogo[key];
  const [name, meta, description, photos, line] = records[number - 1];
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
  $(".description").textContent = description;
  if (key === "sobre-mi" && number === 1) {
    for (const [label, url] of perfiles) {
      const link = textElement("a", label + " ↗");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      $(".profile-links").append(link);
    }
  }
  dialogue([line || name, photos?.length ? guia.ampliar : guia.galeria]);
  showGallery(key, number, photos, name, position);
  $(".entry h3").focus({ preventScroll: true });
}

function readRoute() {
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
    returnFocus?.focus({ preventScroll: true });
    chime([659, 523]);
  }
  pendingList = null;
}

panel.onclick = event => {
  if (event.target === panel) location.hash = "mapa";
};
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape" && !panel.hidden) {
    if ($(".expanded .photo")) $(".expanded .photo").click();
    else if (event.target.type === "search" && event.target.value) return;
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
