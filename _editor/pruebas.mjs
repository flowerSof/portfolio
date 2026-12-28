import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtempDisposable, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archivo, cargar, guardar } from "./catalogo.mjs";
import { publicar, revisar } from "./publicacion.mjs";
import { servidor } from "./servidor.mjs";

async function copia(t) {
  const scratch = await mkdtempDisposable(join(tmpdir(), "portafolio-prueba-"));
  t.after(() => scratch.remove());
  const root = join(scratch.path, "sitio");
  await mkdir(join(root, "imagenes"), { recursive: true });
  await copyFile(new URL("../" + archivo, import.meta.url), join(root, archivo));
  return root;
}

function nueva({ version }, key = "eventos") {
  return {
    version, key, id: null, title: 'Bahía "2026"', subtitle: "Chimbote",
    description: "Primera línea\nSegunda línea $&", comment: "¡Miau!",
    fields: [["Lugar","Chimbote"]], photos: [], links: [["Programa", "https://example.org/agenda"]]
  };
}

function lista(catalog, key) {
  return catalog.sections.find(s => s.key === key).entries;
}

async function foto() {
  const form = new FormData();
  const bytes = await readFile(new URL("../imagenes/gato-pixel.png", import.meta.url));
  form.append("photo0", new Blob([bytes], { type: "image/png" }), "gato.png");
  return form;
}

test("agregar y editar en las seis secciones conserva los enlaces anteriores", async t => {
  const root = await copia(t);
  let data = await cargar(root);
  for (const { key, entries } of data.sections) {
    const draft = nueva(data, key);
    data = await guardar(root, draft);
    assert.deepEqual(lista(data, key).slice(0,-1), entries);
    const last = lista(data, key).at(-1);
    assert.equal(last.id, entries.length + 1);
    assert.equal(last.description, draft.description);
    assert.deepEqual(last.links, draft.links);
    assert.deepEqual(last.fields, draft.fields);
    data = await guardar(root, {...last, key, version:data.version, title:"Editar"});
    assert.equal(lista(data, key).at(-1).title, "Editar");
    assert.equal(lista(data, key).length, entries.length + 1);
  }
  const profile = lista(data, "sobre-mi")[0];
  const links = [["Perfil", "https://example.org/perfil"]];
  data = await guardar(root, {...profile, version:data.version, key:"sobre-mi", links});
  assert.deepEqual(lista(data, "sobre-mi")[0].links, links);
});

test("conserva el encuadre del álbum y rechaza cambios desactualizados o inválidos", async t => {
  const root = await copia(t);
  const draft = nueva(await cargar(root), "viajes");
  draft.photos = [{ position: "0% 100%", alt: "Capuchino" }];
  const saved = await guardar(root, draft, await foto());
  const item = lista(saved, "viajes").at(-1);
  const [photo] = item.photos;
  assert.equal(photo.position, "0% 100%");
  assert.equal(photo.alt, "Capuchino");
  assert.match(photo.file, /^viajes-[\da-f-]+\.png$/);
  const bytes = await readFile(join(root, "imagenes", photo.file));
  await assert.rejects(guardar(root, draft), {status:409});
  const update = {...item, key:"viajes", version:saved.version};
  for (const change of [
    { links:[["Incorrecto","javascript:alert(1)"]] }, { title:" " },
    { fields:[["Fecha",""]] }, { photos:[{ file:"../perfil.jpg" }] }, { photos:Array(6).fill(photo) }
  ]) await assert.rejects(guardar(root, {...update,...change}), {status:400});
  assert.equal((await cargar(root)).version, saved.version);
  await guardar(root, {...update, photos:[]});
  assert.deepEqual(await readFile(join(root, "imagenes", photo.file)), bytes);
});

test("la revisión limita la publicación al destino, versión y archivos elegidos", async t => {
  const root = await copia(t);
  const remote = join(root, "..", "local.git").replaceAll("\\", "/");
  const git = (...args) => execFileSync("git", args, {
    cwd:root, encoding:"utf8", windowsHide:true, stdio:["ignore","pipe","pipe"]
  }).trim();
  git("init","--bare","-b","main",remote);
  git("init","-b","main");
  git("config","user.name","Prueba local");
  git("config","user.email","prueba@example.invalid");
  git("config","commit.gpgsign","false");
  git("remote","add","origin",remote);
  git("add",archivo);
  git("commit","-m","Inicio");
  git("push","-u","origin","main");
  const draft = nueva(await cargar(root), "proyectos");
  draft.photos = [{alt:"Foto de prueba"}];
  const saved = await guardar(root,draft,await foto());
  await writeFile(join(root,"pendiente.txt"), "Otro cambio");
  git("add","pendiente.txt");
  await writeFile(join(root,"portfolio.js"), "// Sitio");
  await writeFile(join(root,"README.md"), "Instrucciones");
  await assert.rejects(revisar(root), {status:409});
  const old = await revisar(root, remote);
  assert.equal(old.other, 1);
  await writeFile(join(root,"portfolio.js"), "// Sitio actualizado");
  await assert.rejects(publicar(root, {version:old.version,message:"Prueba"}, remote), {status:409});
  const { version } = await revisar(root,remote);
  const result = await publicar(root, {version, message:"Añadir proyecto", site:true, editor:false},remote);
  assert.equal(git("--git-dir="+remote,"rev-parse","main"),result.commit);
  const files = git("--git-dir="+remote,"ls-tree","-r","--name-only","main").split("\n");
  assert.deepEqual(files, [archivo, "imagenes/" + lista(saved,"proyectos").at(-1).photos[0].file, "portfolio.js"]);
  assert.equal(git("diff","--cached","--name-only"),"pendiente.txt");
  assert.equal((await revisar(root,remote)).commits.length,0);
});

test("la API local exige sesión y origen y restringe los archivos visibles", async t => {
  const root = await copia(t);
  await mkdir(join(root,"_editor"));
  await copyFile(new URL("editor.html",import.meta.url),join(root,"_editor","editor.html"));
  const app = servidor(root);
  await new Promise((resolve,reject) => app.once("error", reject).listen(0, "127.0.0.1",resolve));
  t.after(() => app.close());
  const url = "http://127.0.0.1:" + app.address().port;
  const html = await (await fetch(url)).text();
  const headers = {"X-Editor":html.match(/name="editor-session" content="([^"]+)"/)[1]};
  assert.equal((await fetch(url + "/api/catalogo")).status,403);
  assert.equal((await fetch(url + "/_editor/servidor.mjs")).status,404);
  const data = await (await fetch(url + "/api/catalogo",{headers})).json();
  const form = new FormData();
  form.set("draft", JSON.stringify(nueva(data)));
  const save = origin => fetch(url + "/api/guardar", {method:"POST",body:form,headers:{...headers,origin}});
  assert.equal((await save("https://example.org")).status,403);
  assert.equal((await save(url)).status,200);
  assert.equal((await save(url)).status,409);
});
