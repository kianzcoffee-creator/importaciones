#!/usr/bin/env node
// Gestiona los anuncios cifrados del Mercado de Contenedores (mercado/data.enc.json).
// El fichero contiene { config, listings } cifrado con AES-256-GCM (clave PBKDF2-SHA256).
// La contraseña nunca se guarda en el repo: se pasa en la variable MERCADO_PASSWORD.
//
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs list               # ver anuncios
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs add anuncio.json   # añadir (o "-" para leer de stdin)
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs remove <id>        # quitar un anuncio
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs config whatsappAdmin 5355551234
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs export > datos.json  # descifrar todo (no lo subas)
//   MERCADO_PASSWORD='…' node scripts/mercado.mjs import datos.json    # cifrar un fichero completo
//   NEW_PASSWORD='…' MERCADO_PASSWORD='…' node scripts/mercado.mjs rekey  # cambiar la contraseña
//
// Compras en grupo y donaciones (campañas):
//   … campaign-add campana.json                  # crear o reemplazar campañas
//   … campaign g-santa partesTomadas 3           # actualizar un dato (también participantes, recaudado, donantes, fechaLimite…)
//   … campaign-remove g-santa
//
// Barcos (también se pueden añadir desde la web, en #/admin):
//   … shipment-add barco.json    # { id, barco, imo, mmsi, naviera, contenedor, bl, puertoSalida, puertoLlegada, salida, eta, estado, listingIds, nota }
//   … shipment-remove b-123
//
// Entregas de donaciones (fotos en mercado/img/entregas/):
//   … testimonial-add t.json     # { texto: "…", nombre: "María", lugar: "Los Sitios, Centro Habana", fecha } (solo testimonios reales)
//   … delivery-add entrega.json  # { foto: "img/entregas/2027-01-10-santiago.jpg", lugar: "Los Sitios, Centro Habana", fecha, texto }
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { webcrypto as crypto, createHash, randomBytes } from "node:crypto";
import { basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const FILE = join(dirname(fileURLToPath(import.meta.url)), "..", "mercado", "data.enc.json");
const ITER = 600000;
const b64 = u => Buffer.from(u).toString("base64");
const unb64 = s => new Uint8Array(Buffer.from(s, "base64"));

function need(name) {
  const v = process.env[name];
  if (!v || v.length < 8) { console.error(`Define ${name} (mínimo 8 caracteres).`); process.exit(1); }
  return v;
}
async function key(password, salt, usage) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base,
    { name: "AES-GCM", length: 256 }, false, [usage]);
}
async function load(password) {
  if (!existsSync(FILE)) return { config: {}, listings: [] };
  const e = JSON.parse(readFileSync(FILE, "utf8"));
  try {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"])
      .then(base => crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(e.salt), iterations: e.iterations, hash: "SHA-256" },
        base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(e.iv) }, k, unb64(e.data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch { console.error("Contraseña incorrecta o fichero dañado."); process.exit(1); }
}
async function save(data, password) {
  if (!Array.isArray(data.listings)) throw new Error("Falta la lista 'listings'.");
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(password, salt, "encrypt"),
    new TextEncoder().encode(JSON.stringify(data))));
  writeFileSync(FILE, JSON.stringify({ v: 1, kdf: "PBKDF2-SHA256", iterations: ITER, salt: b64(salt), iv: b64(iv), data: b64(ct) }) + "\n");
  console.log(`mercado/data.enc.json guardado: ${data.listings.length} anuncios.`);
}
// ---- Cuentas de clientes: mercado/clientes/<id>.enc.json, cifrado con la contraseña del cliente ----
const CLI_DIR = join(dirname(FILE), "clientes");
const clientId = u => createHash("sha256").update("mercado:" + String(u).trim().toLowerCase()).digest("hex").slice(0, 32);
const clientFile = u => join(CLI_DIR, clientId(u) + ".enc.json");
async function encryptJson(obj, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(pw, salt, "encrypt"), new TextEncoder().encode(JSON.stringify(obj))));
  return JSON.stringify({ v: 1, kdf: "PBKDF2-SHA256", iterations: ITER, salt: b64(salt), iv: b64(iv), data: b64(ct) }) + "\n";
}
async function decryptJson(path, pw) {
  const e = JSON.parse(readFileSync(path, "utf8"));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(e.salt), iterations: e.iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(e.iv) }, k, unb64(e.data))));
}
const MIME = { ".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
const readJson = f => JSON.parse(f === "-" ? readFileSync(0, "utf8") : readFileSync(f, "utf8"));

const [cmd, a, b] = process.argv.slice(2);
const password = need("MERCADO_PASSWORD");

// Comandos de clientes (no tocan data.enc.json):
//   CLIENT_PASSWORD='…' … client-set <usuario> cliente.json     # crear o reemplazar la cuenta (nombre, deals…)
//   CLIENT_PASSWORD='…' … client-file-add <usuario> contrato.pdf "Contrato firmado"
//   CLIENT_PASSWORD='…' … client-show <usuario>
if (cmd === "client-set" || cmd === "client-file-add" || cmd === "client-show") {
  const cpw = need("CLIENT_PASSWORD"), user = a;
  if (!user) { console.error("Falta el usuario."); process.exit(1); }
  mkdirSync(join(CLI_DIR, "f"), { recursive: true });
  if (cmd === "client-set") {
    const rec = readJson(b); rec.usuario = user; rec.clave = password; rec.archivos ??= (existsSync(clientFile(user)) ? (await decryptJson(clientFile(user), cpw)).archivos : []) || [];
    writeFileSync(clientFile(user), await encryptJson(rec, cpw)); console.log("Cuenta guardada:", user, "→", clientFile(user));
  } else if (cmd === "client-file-add") {
    const rec = await decryptJson(clientFile(user), cpw), src = b, titulo = process.argv[5] || basename(src);
    const fk = randomBytes(32), iv = randomBytes(12);
    const k = await crypto.subtle.importKey("raw", fk, "AES-GCM", false, ["encrypt"]);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, readFileSync(src)));
    const name = randomBytes(12).toString("hex") + ".enc";
    writeFileSync(join(CLI_DIR, "f", name), JSON.stringify({ v: 1, iv: b64(iv), data: b64(ct) }));
    rec.archivos = [...(rec.archivos || []), { titulo, nombre: basename(src), mime: MIME[extname(src).toLowerCase()] || "application/octet-stream", path: "clientes/f/" + name, key: b64(fk), fecha: new Date().toISOString().slice(0, 10) }];
    writeFileSync(clientFile(user), await encryptJson(rec, cpw)); console.log("Archivo añadido:", titulo);
  } else {
    const rec = await decryptJson(clientFile(user), cpw); delete rec.clave; console.log(JSON.stringify(rec, null, 2));
  }
  process.exit(0);
}
const data = await load(password);
data.config ??= {}; data.listings ??= []; data.campanas ??= []; data.envios ??= []; data.entregas ??= []; data.donaciones ??= []; data.testimonios ??= [];

switch (cmd) {
  case "list":
    for (const l of data.listings) console.log(`${l.id}\t${l.ejemplo ? "[ejemplo] " : ""}${l.tipo}\t${l.contenedor}\t${l.precioContenedor || "a negociar"}\t${l.titulo}`);
    for (const c of data.campanas) console.log(`campaña ${c.id}\t${c.tipo}\t${c.tipo === "compra" ? `${c.partesTomadas || 0}/${c.partes} partes, ${c.participantes || 0} compradores` : `${c.recaudado || 0}/${c.meta} USD, ${c.donantes || 0} donantes`}\thasta ${c.fechaLimite || "—"}\t${c.titulo}`);
    for (const sh of data.envios) console.log(`barco ${sh.id}\t${sh.barco}\t${sh.puertoSalida} → ${sh.puertoLlegada}\t${sh.salida} → ${sh.eta}\tIMO ${sh.imo || "—"}`);
    console.log("config:", JSON.stringify(data.config));
    break;
  case "add": {
    if (!a) { console.error("Uso: add <anuncio.json | ->"); process.exit(1); }
    const items = [].concat(readJson(a));
    for (const l of items) {
      if (!l.id || !l.titulo) { console.error("Cada anuncio necesita 'id' y 'titulo'."); process.exit(1); }
      data.listings = data.listings.filter(x => x.id !== l.id);
      data.listings.unshift({ ...l, publicado: l.publicado || new Date().toISOString().slice(0, 10) });
      console.log("Añadido:", l.id, l.titulo);
    }
    await save(data, password); break;
  }
  case "remove": {
    const n = data.listings.length;
    data.listings = data.listings.filter(x => x.id !== a);
    if (data.listings.length === n) { console.error("No existe el anuncio", a); process.exit(1); }
    await save(data, password); break;
  }
  case "campaign-add": {
    if (!a) { console.error("Uso: campaign-add <campana.json | ->"); process.exit(1); }
    for (const c of [].concat(readJson(a))) {
      if (!c.id || !["compra", "donacion"].includes(c.tipo)) { console.error("Cada campaña necesita 'id' y 'tipo' (compra o donacion)."); process.exit(1); }
      data.campanas = data.campanas.filter(x => x.id !== c.id); data.campanas.push(c); console.log("Campaña:", c.id, c.titulo);
    }
    await save(data, password); break;
  }
  case "campaign": {
    const c = data.campanas.find(x => x.id === a);
    const field = process.argv[4], value = process.argv[5];
    if (!c || !field) { console.error("Uso: campaign <id> <campo> <valor>"); process.exit(1); }
    c[field] = value !== undefined && value !== "" && !isNaN(+value) ? +value : value ?? "";
    console.log(`${c.id}.${field} = ${JSON.stringify(c[field])}`);
    await save(data, password); break;
  }
  case "shipment-add": {
    if (!a) { console.error("Uso: shipment-add <barco.json | ->"); process.exit(1); }
    for (const sh of [].concat(readJson(a))) {
      if (!sh.id || !sh.barco || !sh.salida || !sh.eta) { console.error("Cada barco necesita id, barco, salida y eta."); process.exit(1); }
      data.envios = data.envios.filter(x => x.id !== sh.id); data.envios.push(sh); console.log("Barco:", sh.id, sh.barco);
    }
    await save(data, password); break;
  }
  case "delivery-add": {
    // Fotos o vídeos de entregas para la página "Dona a Cuba": { foto | video, lugar, fecha, texto }
    if (!a) { console.error("Uso: delivery-add <entrega.json | ->"); process.exit(1); }
    for (const e of [].concat(readJson(a))) {
      if (!e.foto && !e.video) { console.error("Cada entrega necesita 'foto' o 'video' (ruta como img/entregas/xxx.jpg)."); process.exit(1); }
      data.entregas.unshift({ fecha: new Date().toISOString().slice(0, 10), ...e }); console.log("Entrega:", e.lugar || e.foto || e.video);
    }
    await save(data, password); break;
  }
  case "testimonial-add": {
    // Testimonios reales de familias que recibieron una entrega: { texto, nombre, lugar, fecha }
    if (!a) { console.error("Uso: testimonial-add <testimonio.json | ->"); process.exit(1); }
    for (const t of [].concat(readJson(a))) {
      if (!t.texto) { console.error("Cada testimonio necesita 'texto'."); process.exit(1); }
      data.testimonios.unshift({ fecha: new Date().toISOString().slice(0, 10), ...t }); console.log("Testimonio:", t.texto.slice(0, 60));
    }
    await save(data, password); break;
  }
  case "shipment-remove": {
    const n = data.envios.length; data.envios = data.envios.filter(x => x.id !== a);
    if (data.envios.length === n) { console.error("No existe el barco", a); process.exit(1); }
    await save(data, password); break;
  }
  case "campaign-remove": {
    const n = data.campanas.length; data.campanas = data.campanas.filter(x => x.id !== a);
    if (data.campanas.length === n) { console.error("No existe la campaña", a); process.exit(1); }
    await save(data, password); break;
  }
  case "config":
    if (!a) { console.error("Uso: config <clave> <valor>"); process.exit(1); }
    data.config[a] = b ?? ""; await save(data, password); break;
  case "export": console.log(JSON.stringify(data, null, 2)); break;
  case "import": await save(readJson(a), password); break;
  case "rekey": await save(data, need("NEW_PASSWORD")); break;
  default: console.error("Comandos: list | add <fichero> | remove <id> | campaign-add <fichero> | campaign <id> <campo> <valor> | campaign-remove <id> | config <clave> <valor> | export | import <fichero> | rekey"); process.exit(1);
}
