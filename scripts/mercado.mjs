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
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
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
const readJson = f => JSON.parse(f === "-" ? readFileSync(0, "utf8") : readFileSync(f, "utf8"));

const [cmd, a, b] = process.argv.slice(2);
const password = need("MERCADO_PASSWORD");
const data = await load(password);
data.config ??= {}; data.listings ??= [];

switch (cmd) {
  case "list":
    for (const l of data.listings) console.log(`${l.id}\t${l.ejemplo ? "[ejemplo] " : ""}${l.tipo}\t${l.contenedor}\t${l.precioContenedor || "a negociar"}\t${l.titulo}`);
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
  case "config":
    if (!a) { console.error("Uso: config <clave> <valor>"); process.exit(1); }
    data.config[a] = b ?? ""; await save(data, password); break;
  case "export": console.log(JSON.stringify(data, null, 2)); break;
  case "import": await save(readJson(a), password); break;
  case "rekey": await save(data, need("NEW_PASSWORD")); break;
  default: console.error("Comandos: list | add <fichero> | remove <id> | config <clave> <valor> | export | import <fichero> | rekey"); process.exit(1);
}
