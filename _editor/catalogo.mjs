import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, rename, unlink, lstat } from "node:fs/promises";
import { join } from "node:path";

export const archivo = "catalogo-pixel.js";
export const hash = value => createHash("sha256").update(value).digest("hex");
export const imagenValida = name => typeof name === "string" &&
  /^[\p{L}\p{N}_ -][\p{L}\p{N}_. -]*\.(?:jpe?g|png|avif|webp)$/iu.test(name);

export function comprobar(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}

function texto(value, limit, required = false) {
  comprobar(typeof value === "string" && value.length <= limit, "Hay un campo de texto demasiado largo.");
  comprobar(!required || value.trim(), "Completa el título y la descripción.");
  return value.trim();
}

// Solo se leen las constantes de datos. El editor nunca ejecuta el código de un catálogo.
const blocks = {
  catalogo: /^const catalogo = (\{[\s\S]*?^\});/m,
  fotosViajes: /^const fotosViajes = (\{[\s\S]*?^\});/m,
  perfiles: /^const perfiles = (\[[\s\S]*?^\]);/m
};

async function leer(root) {
  const source = await readFile(join(root, archivo), "utf8");
  const data = { source, version: hash(source) };
  for (const [name, pattern] of Object.entries(blocks)) {
    try {
      data[name] = JSON.parse(source.match(pattern)[1]);
    } catch {
      comprobar(false, "No pude leer " + name + " en " + archivo + ". Revisa su formato antes de guardar.", 409);
    }
  }
  return data;
}

function foto(entry) {
  return typeof entry === "string" ? { file: entry } : entry;
}

function ficha(data, key, entry, index) {
  const [title, subtitle, description, media, comment, links = [], fields = []] = entry;
  const photos = key === "viajes" ? data.fotosViajes[media] : media;
  comprobar(Array.isArray(photos), "Falta el álbum de " + title + ".", 409);
  return {
    id: index + 1, title, subtitle, description, comment, photos: photos.map(foto), fields,
    links: key === "sobre-mi" && index === 0 ? data.perfiles : links
  };
}

export async function cargar(root) {
  const data = await leer(root);
  const sections = Object.entries(data.catalogo).map(([key, [name, , rows]]) => ({
    key, name, entries: rows.map((row, i) => ficha(data, key, row, i))
  }));
  return { version: data.version, sections };
}

function enlaces(input) {
  comprobar(Array.isArray(input) && input.length <= 30, "Revisa la lista de enlaces.");
  return input.map(pair => {
    comprobar(Array.isArray(pair), "Enlace incompleto.");
    const label = texto(pair[0], 90);
    const url = URL.parse(texto(pair[1], 2048));
    comprobar(label && url && ["https:", "http:"].includes(url.protocol) && !url.username && !url.password,
      "Cada enlace necesita un nombre y una dirección web válida, por ejemplo https://github.com/flowerSof.");
    return [label, url.href];
  });
}

function campos(input = []) {
  comprobar(Array.isArray(input) && input.length <= 30, "Puedes añadir hasta 30 campos por ficha.");
  return input.map(pair => {
    comprobar(Array.isArray(pair) && pair.length === 2, "Campo incompleto.");
    const label = texto(pair[0], 60);
    const value = texto(pair[1], 500);
    comprobar(label && value, "Completa el nombre y el valor de cada campo.");
    return [label, value];
  });
}

function extension(bytes) {
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (/^ftypavi[fs]/.test(bytes.toString("ascii", 4, 12))) return "avif";
  comprobar(false, "La foto debe ser JPG, PNG, WebP o AVIF.");
}

// Conserva el formato del catálogo para que Git muestre solo las fichas editadas.
function enLinea(value) {
  if (Array.isArray(value)) return "[" + value.map(enLinea).join(", ") + "]";
  if (value && typeof value === "object") {
    return "{ " + Object.entries(value).map(([key,item]) => JSON.stringify(key) + ": " + enLinea(item)).join(", ") + " }";
  }
  return JSON.stringify(value);
}

function serializar(data) {
  const nl = data.source.includes("\r\n") ? "\r\n" : "\n";
  const sections = Object.entries(data.catalogo).map(([key, [title, tip, entries]]) => {
    const rows = entries.map(entry => "    " + enLinea(entry)).join("," + nl);
    return "  " + JSON.stringify(key) + ": [" + JSON.stringify(title) + ", " + JSON.stringify(tip) +
      ", [" + nl + rows + nl + "  ]]";
  });
  const catalog = "{" + nl + sections.join("," + nl) + nl + "}";
  const albums = JSON.stringify(data.fotosViajes, null, 2).replaceAll("\n", nl);
  const profiles = "[" + nl + data.perfiles.map(link => "  " + enLinea(link)).join("," + nl) + nl + "]";
  return data.source
    .replace(blocks.perfiles, () => "const perfiles = " + profiles + ";")
    .replace(blocks.fotosViajes, () => "const fotosViajes = " + albums + ";")
    .replace(blocks.catalogo, () => "const catalogo = " + catalog + ";");
}

export async function guardar(root, draft, form) {
  const data = await leer(root);
  const { key, id, version } = draft;
  const conflict = "El catálogo cambió en otra ventana. Conserva tu texto y recarga el editor para revisar los cambios.";
  comprobar(data.version === version, conflict, 409);
  comprobar(Object.hasOwn(data.catalogo, key), "Sección desconocida.");
  const entries = data.catalogo[key][2];
  comprobar(id === null || (Number.isInteger(id) && id >= 1 && id <= entries.length), "Ficha desconocida.");
  const index = id === null ? entries.length : id - 1;
  const existing = id === null ? [] : ficha(data, key, entries[index], index).photos;
  const uploads = [];
  const photos = [];
  comprobar(Array.isArray(draft.photos) && (key !== "viajes" || draft.photos.length <= 5),
    "Cada destino de Viajes admite hasta cinco fotos.");
  for (const [i, item] of draft.photos.entries()) {
    let file = item.file;
    if (file == null) {
      const upload = form.get("photo" + i);
      comprobar(upload instanceof File && upload.size > 0 && upload.size <= 12 * 1024 * 1024,
        "Cada foto debe pesar entre 1 byte y 12 MB.");
      const bytes = Buffer.from(await upload.arrayBuffer());
      file = key + "-" + randomUUID() + "." + extension(bytes);
      uploads.push({ file, bytes });
    } else {
      comprobar(imagenValida(file) && existing.some(photo => photo.file === file), "La foto no pertenece a esta ficha.");
    }
    const alt = texto(item.alt ?? "", 500);
    const position = item.position || "50% 50%";
    comprobar(/^(100|\d{1,2})% (100|\d{1,2})%$/.test(position), "El encuadre debe estar entre 0 y 100.");
    photos.push({ file, ...(position !== "50% 50%" && { position }), ...(alt && { alt }) });
  }
  const row = [texto(draft.title, 180, true), texto(draft.subtitle, 300), texto(draft.description, 12000, true),
    photos, texto(draft.comment, 500)];
  const links = enlaces(draft.links);
  const fields = campos(draft.fields);
  const profile = key === "sobre-mi" && index === 0;
  if (profile) data.perfiles = links;
  if ((!profile && links.length) || fields.length) row.push(profile ? [] : links);
  if (fields.length) row.push(fields);
  if (key === "viajes") {
    const slug = id === null ? "viaje-" + randomUUID().slice(0, 12) : entries[index][3];
    data.fotosViajes[slug] = photos;
    row[3] = slug;
  }
  entries[index] = row;

  const destination = join(root, archivo);
  const temp = destination + "." + randomUUID() + ".tmp";
  const folder = join(root, "imagenes");
  comprobar((await lstat(folder)).isDirectory(), "Revisa la carpeta imagenes.", 409);
  const created = [];
  try {
    await writeFile(temp, serializar(data), { flag: "wx" });
    for (const { file, bytes } of uploads) {
      const path = join(folder, file);
      await writeFile(path, bytes, { flag: "wx" });
      created.push(path);
    }
    comprobar(hash(await readFile(destination)) === version, conflict, 409);
    await rename(temp, destination);
  } catch (error) {
    await Promise.allSettled([temp, ...created].map(path => unlink(path)));
    throw error;
  }
  return { ...await cargar(root), saved: { key, id: index + 1 } };
}
