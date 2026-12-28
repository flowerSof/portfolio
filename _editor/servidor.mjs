import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readFile, lstat } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { cargar, comprobar, guardar, imagenValida } from "./catalogo.mjs";
import { publicar, revisar } from "./publicacion.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const types = {
  ".js":"text/javascript; charset=utf-8", ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".avif":"image/avif", ".webp":"image/webp",
  ".svg":"image/svg+xml", ".woff":"font/woff"
};
const allowed = new Set(["index.html","catalogo-pixel.js","estilos.css","portfolio.js","arte-floral.js","juegos.js",
  "juegos.css","sierra-pixel.woff","imagenes/flor.svg","imagenes/estrellas.svg","_editor/panel.css","_editor/panel.js"]);

async function body(req) {
  const packets = [];
  let size = 0;
  for await (const packet of req) {
    size += packet.length;
    comprobar(size <= 80*1024*1024, "Hay más de 80 MB en esta carga. Guarda las fotos en tandas.", 413);
    packets.push(packet);
  }
  return Buffer.concat(packets);
}

async function resource(root, name, res, token) {
  if (name === "") name = "_editor/editor.html";
  const image = name.startsWith("imagenes/") && imagenValida(name.slice(9));
  comprobar(name === "_editor/editor.html" || allowed.has(name) || image, "Archivo no encontrado.", 404);
  const path = join(root, name);
  comprobar((await lstat(path)).isFile(), "Archivo no encontrado.", 404);
  let bytes = await readFile(path);
  if (name === "_editor/editor.html") bytes = bytes.toString("utf8").replace("{{SESSION}}", token);
  res.setHeader("Content-Type", types[extname(name).toLowerCase()]);
  res.end(bytes);
}

export function servidor(root = project, remote) {
  const token = randomBytes(32).toString("hex");
  let writing = false;
  const app = createServer(async (req, res) => {
    const host = "127.0.0.1:" + app.address().port;
    const origin = "http://" + host;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Content-Security-Policy", "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const json = value => res.end(JSON.stringify(value));
    try {
      comprobar(req.headers.host === host && (!req.headers.origin || req.headers.origin === origin), "Acceso local requerido.", 403);
      const path = decodeURIComponent(new URL(req.url,origin).pathname);
      if (req.method === "GET" && !path.startsWith("/api/")) {
        await resource(root, path.slice(1), res, token);
        return;
      }
      comprobar(req.headers["x-editor"] === token, "Vuelve a abrir el editor local.", 403);
      if (req.method === "GET" && path === "/api/catalogo") return json(await cargar(root));
      if (req.method === "GET" && path === "/api/revision") return json(await revisar(root, remote));
      comprobar(req.method === "POST" && req.headers.origin === origin, "Solicitud no válida.", 403);
      comprobar(!writing, "Hay otra operación en curso. Espera a que termine.", 409);
      writing = true;
      try {
        const buffer = await body(req);
        if (path === "/api/guardar") {
          const form = await new Response(buffer, {headers:{"Content-Type":req.headers["content-type"]}}).formData();
          const draft = JSON.parse(form.get("draft"));
          return json(await guardar(root, draft, form));
        }
        if (path === "/api/publicar") return json(await publicar(root, JSON.parse(buffer.toString()), remote));
        comprobar(false, "Acción desconocida.", 404);
      } finally { writing = false; }
    } catch (e) {
      res.statusCode = e.status || (e.code === "ENOENT" ? 404 : e instanceof SyntaxError ? 400 : 500);
      if (!e.status && res.statusCode===500) console.error(e);
      json({error:e.status ? e.message : "No se pudo completar la operación. Revisa los archivos y vuelve a intentarlo."});
    }
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = servidor();
  app.once("error", error => {
    if (error.code === "EADDRINUSE") app.listen(0,"127.0.0.1");
    else throw error;
  });
  app.once("listening", () => {
    const url = "http://127.0.0.1:" + app.address().port + "/";
    console.log("Editor de Sofia Flores · " + url);
    console.log("Mantén abierta esta ventana mientras editas. Para salir, pulsa Ctrl+C.");
    if (process.argv.includes("--abrir") && process.platform === "win32") {
      spawn("explorer.exe", [url], {windowsHide:true,stdio:"ignore"}).on("error",()=>console.log("Abre " + url));
    }
  });
  app.listen(4178,"127.0.0.1");
}
