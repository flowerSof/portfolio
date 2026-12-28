import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { lstat, readFile } from "node:fs/promises";
import { join } from "node:path";
import { archivo, cargar, comprobar, hash, imagenValida } from "./catalogo.mjs";

const run = promisify(execFile);
export const destino = "https://github.com/flowerSof/portfolio.git";
const herramientas = new Set([".vercelignore", "Editar portafolio.cmd", "README.md",
  "_editor/catalogo.mjs", "_editor/publicacion.mjs", "_editor/servidor.mjs",
  "_editor/editor.html", "_editor/panel.css", "_editor/panel.js", "_editor/pruebas.mjs"]);

async function git(root, ...args) {
  try {
    const { stdout } = await run("git", ["--literal-pathspecs", ...args], {
      cwd: root, windowsHide: true, timeout: 120000, maxBuffer: 4 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C" }
    });
    return stdout.trimEnd();
  } catch (error) {
    const issue = error.stderr || "";
    if (/non-fast-forward|fetch first|rejected/.test(issue)) {
      comprobar(false, "GitHub rechazó el envío. Revisa si hay cambios remotos o restricciones en main desde GitHub Desktop.", 409);
    }
    if (/Authentication failed|could not read Username|Permission denied|403/.test(issue)) {
      comprobar(false, "GitHub no autorizó el envío. Comprueba tu sesión de Git y tus permisos en el repositorio.", 403);
    }
    if (/Author identity unknown/.test(issue)) comprobar(false, "Configura tu nombre y correo en GitHub Desktop antes de publicar.", 409);
    comprobar(false, args[0] === "push"
      ? "No se completó el envío. El commit queda en tu equipo. Revisa la conexión y vuelve a abrir Publicar en GitHub."
      : "No pude completar la operación de Git. Revisa la rama y los cambios en GitHub Desktop.", 409);
  }
}

// Solo se ofrecen los archivos del catálogo, fotos referenciadas y archivos
// identificados del editor. Los demás cambios del repositorio quedan fuera.
export async function revisar(root, expected = destino) {
  const branch = await git(root, "branch", "--show-current");
  comprobar(branch === "main", "Cambia a la rama main en GitHub Desktop para publicar desde el editor.", 409);
  const remote = await git(root, "remote", "get-url", "--push", "--all", "origin");
  comprobar(remote === expected, "El destino de origin no coincide con el repositorio del portafolio.", 409);
  const head = await git(root, "rev-parse", "HEAD");
  const upstream = await git(root, "rev-parse", "refs/remotes/origin/main");
  const common = await git(root, "merge-base", upstream, head);
  comprobar(common === upstream, "Hay cambios entrantes en GitHub Desktop. Sincroniza la rama antes de publicar.", 409);
  const log = await git(root, "log", "--format=%h %s", upstream + ".." + head);
  const status = await git(root, "status", "--porcelain=v1", "--no-renames", "--untracked-files=all", "-z");
  const { sections } = await cargar(root);
  const images = new Set();
  for (const section of sections) {
    for (const item of section.entries) {
      for (const { file } of item.photos) if (imagenValida(file)) images.add("imagenes/" + file);
    }
  }
  const files = [];
  const digests = [];
  let other = 0;
  for (const line of status.split("\0").filter(Boolean)) {
    const name = line.slice(3);
    const code = line.slice(0, 2);
    comprobar(!code.includes("U") && !["AA","DD"].includes(code), "Hay un conflicto pendiente en GitHub Desktop.", 409);
    const group = name === archivo || images.has(name) ? "contenido" :
      ["portfolio.js","estilos.css"].includes(name) ? "sitio" : herramientas.has(name) ? "editor" : "";
    if (!group || code.includes("D")) {
      comprobar(!images.has(name) && name !== archivo, "Falta un archivo del catálogo. Recupera " + name + " antes de publicar.", 409);
      other++;
      continue;
    }
    comprobar(code === "??" || code.includes(" "), "Revisa los cambios parcialmente preparados en " + name + " desde GitHub Desktop.", 409);
    const path = join(root, name);
    comprobar((await lstat(path)).isFile(), "Git encontró un archivo que no se puede publicar.", 409);
    files.push({name, group, added: code === "??" || code[0] === "A"});
    digests.push(hash(await readFile(path)));
  }
  return {
    files, other, commits: log ? log.split("\n") : [],
    version: hash(JSON.stringify([head, upstream, files, digests]))
  };
}

export async function publicar(root, request, expected = destino) {
  const review = await revisar(root, expected);
  comprobar(request.version === review.version, "Los cambios son distintos. Revisa la lista actual antes de publicar.", 409);
  const names = review.files.filter(item => item.group === "contenido" ||
    (item.group === "sitio" && request.site === true) || (item.group === "editor" && request.editor === true)).map(item => item.name);
  comprobar(names.length || review.commits.length, "No hay cambios para publicar.");
  if (names.length) {
    const message = request.message?.trim();
    comprobar(message && message.length <= 140 && !/[\r\n\0]/.test(message), "Escribe un título de hasta 140 caracteres para el commit.");
    await git(root, "add", "--", ...names);
    await git(root, "commit", "--only", "-m", message, "--", ...names);
  }
  const commit = await git(root, "rev-parse", "HEAD");
  await git(root, "push", "origin", commit + ":refs/heads/main");
  return { commit };
}
