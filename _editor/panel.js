"use strict";
const $ = selector => document.querySelector(selector);
const session = $('meta[name="editor-session"]').content;
const edit = $("#edit");
const review = $("#review");
const tabs = [...document.querySelectorAll("[data-tab]")];
const labels = {
  proyectos: "Nombre del proyecto", eventos: "Nombre del evento", logros: "Nombre del reconocimiento",
  voluntariado: "Nombre de la iniciativa", viajes: "Ciudad o destino", "sobre-mi": "Nombre o tema"
};
let catalog, section, id, photos, links, fields, currentPhoto, dirty = false, busy = false, lastChange = "";

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function button(text, action) {
  const el = element("button",text);
  el.type = "button";
  el.onclick = action;
  return el;
}
function say(text, state = "", target = $("#status")) {
  target.textContent = text;
  target.className = state;
}
async function api(path, body) {
  const result = await fetch("/api/" + path, {
    headers: { "X-Editor":session },
    method:body ? "POST" : "GET", body
  });
  const data = await result.json();
  if (!result.ok) throw new Error(data.error || "No se pudo completar la operación.");
  return data;
}
function failure(error) {
  return error instanceof TypeError ? "No encuentro el servidor. Vuelve a abrir Editar portafolio.cmd." : error.message;
}
function svgIcon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("aria-hidden","true");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href","#ico-" + key);
  svg.append(use);
  return svg;
}
function safeLink(value) {
  const url = URL.parse(value);
  return url && ["http:","https:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
}
function tab(name) {
  tabs.forEach(btn => {
    const active = btn.dataset.tab === name;
    btn.setAttribute("aria-pressed", String(active));
    $("#" + btn.dataset.tab).hidden = !active;
  });
}
tabs.forEach(btn => btn.onclick = () => tab(btn.dataset.tab));
function changed() {
  dirty = true;
  $("#save").disabled = false;
  $("#view-entry").hidden = true;
  say("Cambios sin guardar");
  preview();
}
function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
}
function listEntries() {
  const term = normalize($("#filter").value);
  const list = $("#entries");
  const nodes = section.entries.filter(entry => normalize([entry.title, entry.subtitle, entry.description,
    ...entry.fields.flat(), ...entry.links.map(link=>link[0])].join(" ")).includes(term))
    .map(entry => {
      const btn = button(entry.title, () => openEntry(section,entry));
      btn.setAttribute("aria-pressed",String(entry.id === id));
      return btn;
    });
  list.replaceChildren(...nodes);
  if (!nodes.length) list.append(element("p",term ? "Sin coincidencias." : "Aquí aparecerá tu primera ficha."));
  $("#list-title").textContent = "Fichas (" + nodes.length + ")";
}
function listSections() {
  $("#sections").replaceChildren(...catalog.sections.map(item => {
    const btn = button("",()=>openEntry(item));
    btn.setAttribute("aria-pressed",String(section.key === item.key));
    btn.append(svgIcon(item.key), element("span",item.name), element("small",item.entries.length));
    return btn;
  }));
}
function openEntry(selected, entry = null, saved = false) {
  if (busy || (dirty && !confirm("Hay cambios sin guardar. ¿Descartarlos y cambiar de ficha?"))) return;
  for (const photo of photos || []) if (photo.upload) URL.revokeObjectURL(photo.url);
  if (selected !== section || saved) $("#filter").value = "";
  section = selected;
  id = entry?.id ?? null;
  dirty = false;
  photos = (entry?.photos || []).map(photo => ({...photo, url:"/imagenes/" + encodeURIComponent(photo.file)}));
  links = structuredClone(entry?.links || []);
  fields = structuredClone(entry?.fields || []);
  currentPhoto = 0;
  $("#heading").textContent = id ? "Editar ficha" : "Nueva ficha";
  $("#section-name").textContent = section.name;
  $("#title").placeholder = labels[section.key];
  for (const field of ["title","subtitle","description","comment"]) $("#" + field).value = entry?.[field] || "";
  $("#view-entry").hidden = !id;
  if (id) $("#view-entry").href = "/index.html#" + section.key + "/" + id;
  $("#save").disabled = true;
  $("#save").textContent = id ? "Guardar cambios" : "Guardar ficha";
  listSections();
  listEntries();
  showPhotos();
  showPairs("link",links);
  showPairs("custom",fields);
  tab("content");
  preview();
  if (saved) {
    say("Guardado en el repositorio local.", "good");
    const active = $('#entries [aria-pressed="true"]');
    if (active) $("#entries").scrollTop = active.offsetTop - $("#entries").firstElementChild.offsetTop;
  } else say(id ? "Ficha guardada" : "* Campos obligatorios");
}
$("#new").onclick = () => { openEntry(section); if (!dirty) $("#title").focus(); };
$("#filter").oninput = listEntries;
window.addEventListener("beforeunload", event => {
  if (dirty || busy) { event.preventDefault(); event.returnValue = true; }
});

function previewPhoto() {
  const photo = photos[currentPhoto];
  $("#empty-preview").hidden = Boolean(photo);
  const image = $("#preview-photo");
  image.hidden = !photo;
  if (photo) {
    if (image.getAttribute("src") !== photo.url) image.src = photo.url;
    image.alt = photo.alt || $("#title").value;
    image.style.objectPosition = photo.position || "50% 50%";
  } else image.removeAttribute("src");
  $("#prev").hidden = $("#next-photo").hidden = $("#number").hidden = photos.length < 2;
  $("#number").textContent = (currentPhoto+1) + " / " + photos.length;
}
function preview() {
  const title = $("#title").value.trim();
  $("#live-title").textContent = title || labels[section.key];
  $("#live-meta").textContent = $("#subtitle").value;
  $("#live-fields").replaceChildren();
  for (const [label,value] of fields) {
    if (label || value) $("#live-fields").append(element("dt",label),element("dd",value));
  }
  $("#live-description").textContent = $("#description").value || (title ? "" : "Aquí verás cómo queda tu ficha mientras escribes.");
  $("#live-comment").textContent = $("#comment").value || title || "¡Miau! Escribe mi mensaje y aparecerá aquí.";
  $("#live-links").replaceChildren();
  for (const [label,url] of links) {
    if (!label || !safeLink(url)) continue;
    const link = element("a",label + " ↗");
    link.href = safeLink(url);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    $("#live-links").append(link);
  }
  $("#empty-preview svg use").setAttribute("href","#ico-" + section.key);
  previewPhoto();
}
$("#prev").onclick = () => {currentPhoto = (currentPhoto+photos.length-1)%photos.length;previewPhoto();};
$("#next-photo").onclick = () => {currentPhoto = (currentPhoto+1)%photos.length;previewPhoto();};
$("#content").oninput = changed;

function inputField(label, value, update, type = "text", limit = 500) {
  const field = element("label",label);
  const input = element("input");
  input.type = type;
  input.maxLength = limit;
  input.value = value ?? "";
  input.oninput = () => { update(input.value); changed(); };
  field.append(input);
  return field;
}
function showPhotos() {
  const isTrip = section.key === "viajes";
  $("#photo-count").textContent = photos.length;
  $("#add-photo").disabled = isTrip && photos.length >= 5;
  $("#photo-hint").textContent = (isTrip ? "Hasta 5 fotos. " : "") +
    "JPG, PNG, WebP o AVIF. Máximo 12 MB por foto. Quitar una imagen conserva el archivo original.";
  const rows = $("#photo-rows");
  rows.replaceChildren();
  photos.forEach((photo,i) => {
    const row = element("div",undefined,"file-row");
    const bar = element("div",undefined,"file-tools");
    const img = new Image();
    img.src = photo.url;
    img.alt = "Foto " + (i+1);
    img.onclick = () => { currentPhoto=i; previewPhoto(); };
    img.style.objectPosition = photo.position || "50% 50%";
    const move = step => {
      const to = i+step;
      [photos[i],photos[to]] = [photos[to],photos[i]];
      currentPhoto = to;
      showPhotos();changed();
    };
    const earlier = button("↑",()=>move(-1)), later = button("↓",()=>move(1));
    earlier.title = "Mover antes";
    later.title = "Mover después";
    earlier.disabled = i === 0;
    later.disabled = i === photos.length-1;
    bar.append(img,element("strong","Foto " + (i+1)),earlier,later,button("Quitar",()=>{
      photos.splice(i,1);
      if (photo.upload) URL.revokeObjectURL(photo.url);
      currentPhoto = Math.max(0,i-1);
      showPhotos();changed();
    }));
    const pos = (photo.position || "50% 50%").split(" ").map(n=>parseInt(n,10));
    const sliders = element("div",undefined,"sliders");
    ["Horizontal","Vertical"].forEach((label,j) => {
      sliders.append(inputField(label,pos[j],value=>{
        pos[j] = value;
        photo.position = pos[0] + "% " + pos[1] + "%";
        img.style.objectPosition = photo.position;
        currentPhoto = i;
      },"range"));
    });
    row.onfocusin = () => {currentPhoto=i; previewPhoto();};
    row.append(bar,inputField("Texto alternativo",photo.alt,value=>photo.alt=value),sliders);
    rows.append(row);
  });
}
$("#add-photo").onclick = () => $("#picker").click();
$("#picker").onchange = async event => {
  const batch = Array.from(event.target.files);
  event.target.value = "";
  if (!batch.length) return;
  if (section.key === "viajes" && photos.length + batch.length > 5) return say("Elige hasta cinco fotos por viaje.","error");
  if (batch.some(file=>file.size > 12*1024*1024 || !/^image\/(jpeg|png|webp|avif)$/.test(file.type)))
    return say("Comprueba el formato y el tamaño de las fotos.","error");
  if ([...photos.map(p=>p.upload), ...batch].reduce((n,f)=>n+(f?.size || 0),0) > 79*1024*1024)
    return say("Guarda las fotos en varias tandas de menos de 80 MB.","error");
  const additions = batch.map(upload=>({upload,url:URL.createObjectURL(upload),alt:""}));
  setBusy(true);
  try {
    await Promise.all(additions.map(photo=>{const img=new Image();img.src=photo.url;return img.decode();}));
    currentPhoto = photos.length;
    photos.push(...additions);
    showPhotos();changed();
  } catch {
    additions.forEach(photo=>URL.revokeObjectURL(photo.url));
    say("No se pudo abrir una de las fotos. Revisa los archivos.","error");
  } finally {setBusy(false);}
};

function showPairs(kind, pairs) {
  const link = kind === "link";
  $("#" + kind + "-count").textContent = pairs.length;
  const rows = $("#" + kind + "-rows");
  rows.replaceChildren(...pairs.map((pair,i)=>{
    const row = element("div",undefined,"file-row");
    const bar = element("div",undefined,"file-tools");
    bar.append(element("strong",(link ? "Enlace " : "Campo ") + (i+1)),button("Quitar",()=>{
      pairs.splice(i,1); showPairs(kind,pairs); changed();
    }));
    const label = inputField(link ? "Texto del enlace" : "Nombre del campo",pair[0],value=>pair[0]=value,"text",link ? 90 : 60);
    label.firstElementChild.placeholder = link ? "Ver proyecto" : "Lugar";
    const value = inputField(link ? "Dirección web" : "Valor",pair[1],v=>pair[1]=v,link ? "url" : "text",link ? 2048 : 500);
    value.firstElementChild.placeholder = link ? "https://…" : "Chimbote, Perú";
    row.append(bar,label,value);
    return row;
  }));
  const add = $("#add-" + kind);
  add.disabled = pairs.length >= 30;
  add.onclick = () => {
    pairs.push(["",""]); showPairs(kind,pairs); changed();
    rows.lastElementChild.querySelector("input").focus();
  };
}

function setBusy(value) {
  busy = value;
  $("#fields").disabled = value;
  $("#publish").disabled = value;
  $(".library").inert = value;
}
edit.noValidate = true;
edit.onsubmit = async event => {
  event.preventDefault();
  if (!dirty || busy) return;
  for (const field of [$("#title"),$("#description")]) {
    if (field.value.trim()) continue;
    tab("content"); field.focus(); say("Completa el título y la descripción.","error"); return;
  }
  const incomplete = fields.findIndex(([label,value])=>!label.trim() || !value.trim());
  if (incomplete >= 0) {
    tab("custom");
    $("#custom-rows").children[incomplete].querySelector("input").focus();
    say("Completa el nombre y el valor de cada campo.","error"); return;
  }
  const bad = links.findIndex(([label,url])=>!label.trim() || !safeLink(url));
  if (bad >= 0) {
    tab("links");
    $("#link-rows").children[bad].querySelector("input").focus();
    say("Completa el texto y la dirección de cada enlace con http o https.","error"); return;
  }
  const form = new FormData();
  const draft = {version:catalog.version,key:section.key,id,links,fields};
  for (const field of ["title","subtitle","description","comment"]) draft[field] = $("#"+field).value;
  draft.photos = photos.map(({file,upload,position,alt},i)=>{
    if (upload) form.append("photo"+i,upload);
    return {file,position,alt};
  });
  form.append("draft",JSON.stringify(draft));
  setBusy(true);
  say("Guardando en el repositorio…");
  try {
    catalog = await api("guardar",form);
    const selected = catalog.sections.find(s=>s.key===catalog.saved.key);
    const entry = selected.entries[catalog.saved.id-1];
    lastChange = (id ? "Actualizar " : "Añadir ") + entry.title;
    dirty = false;
    setBusy(false);
    openEntry(selected,entry,true);
  } catch (e) { say(failure(e),"error"); }
  finally { setBusy(false); }
};

const reviewStatus = $("#review-status");
const confirmButton = $("#confirm");
const details = $("#review-files");
const info = $("#commit-info");
const message = $("#commit-title");
function fileList(names) {
  const list = element("ul");
  for (const name of names) list.append(element("li",name));
  details.append(list);
  return list;
}
function renderReview({version,files,other,commits}) {
  const choices = {site:false, editor:false};
  const content = files.filter(f=>f.group==="contenido");
  const names = rows => rows.map(f=>(f.added?"+ ":"• ")+f.name);
  if (content.length) {
    details.append(element("strong","Catálogo y fotos"));
    fileList(names(content));
  }
  function update() {
    const count = files.filter(file=>file.group==="contenido" || (file.group==="sitio"?choices.site:choices.editor)).length;
    info.hidden = !count;
    confirmButton.hidden = !count && !commits.length;
    say(count || commits.length ? "Se enviarán a main " + count + " archivos modificados y " + commits.length +
      " commits previos. Si Vercel está conectado, se actualizará el sitio." :
      files.length ? "Selecciona qué quieres enviar." : "No hay cambios del portafolio pendientes de envío.", "", reviewStatus);
  }
  function group(key,kind,title,include) {
    const matches = files.filter(file=>file.group===kind);
    if (!matches.length) return;
    const label = element("label",undefined,"check");
    const check = element("input");
    check.type = "checkbox";
    check.checked = choices[key] = include;
    label.append(check,document.createTextNode(title));
    details.append(label);
    fileList(names(matches));
    check.onchange = () => {choices[key]=check.checked;update();};
  }
  group("site","sitio","Incluir cambios de visualización del sitio",true);
  group("editor","editor","Incluir el editor local y las instrucciones",false);
  if (commits.length) {
    details.append(element("strong","Commits locales que también se enviarán"));
    fileList(commits);
  }
  if (other) details.append(element("p","Otros archivos que quedarán fuera del commit: " + other + "."));
  message.value = (lastChange || "Actualizar fichas del portafolio").slice(0,140);
  update();
  confirmButton.onclick = async () => {
    if (busy) return;
    if (!info.hidden && !message.value.trim()) {message.focus();return;}
    setBusy(true);
    details.inert = message.disabled = confirmButton.disabled = $("#close-review").disabled = true;
    say("Enviando a GitHub… Si Git pide iniciar sesión, usa la ventana de Git.","",reviewStatus);
    try {
      const result = await api("publicar",JSON.stringify({...choices,version,message:message.value}));
      say("Cambios enviados a GitHub.","good",reviewStatus);
      const link = element("a","Ver commit " + result.commit.slice(0,8) + " ↗");
      link.href = "https://github.com/flowerSof/portfolio/commit/" + result.commit;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      details.replaceChildren(link);
      lastChange = "";
    } catch(e) {
      details.replaceChildren();
      say(failure(e) + " Abre de nuevo esta revisión antes de reintentar.","error",reviewStatus);
    } finally {
      info.hidden = confirmButton.hidden = true;
      details.inert = message.disabled = confirmButton.disabled = $("#close-review").disabled = false;
      setBusy(false);
    }
  };
}
$("#publish").onclick = async () => {
  if (dirty) { say("Guarda la ficha antes de publicar.","error");$("#save").focus();return; }
  setBusy(true);
  details.replaceChildren();
  info.hidden = confirmButton.hidden = true;
  say("Revisando el repositorio…","",reviewStatus);
  review.showModal();
  try { renderReview(await api("revision")); }
  catch (e) { say(failure(e),"error",reviewStatus); }
  finally { setBusy(false); }
};
$("#close-review").onclick = () => review.close();
review.oncancel = e => {if (busy) e.preventDefault();};

async function start() {
  if (location.protocol === "file:" || session.startsWith("{{")) return;
  try {
    const [data, site] = await Promise.all([api("catalogo"),fetch("/index.html").then(r=>r.text())]);
    const icons = new DOMParser().parseFromString(site,"text/html").querySelector(".sprites");
    if (icons) document.body.prepend(icons);
    catalog = data;
    openEntry(catalog.sections[0]);
    $("#loading").hidden = true;
    $(".workspace").hidden = false;
  } catch(e) { $("#loading").textContent = failure(e); }
}
start();
