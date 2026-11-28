#!/usr/bin/env node
// Cifra data.js -> data.enc.json (AES-256-GCM, clave derivada con PBKDF2-SHA256).
// Uso: IMPORT_PASSWORD='tu contraseña' node scripts/encrypt_data.mjs
// Solo data.enc.json se sube a GitHub; data.js queda en local (.gitignore).
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const password = process.env.IMPORT_PASSWORD;
if (!password || password.length < 12) {
  console.error("Define IMPORT_PASSWORD (mínimo 12 caracteres).");
  process.exit(1);
}
const src = readFileSync("data.js", "utf8");
const json = src.slice(src.indexOf("=") + 1).trim().replace(/;$/, "");
JSON.parse(json); // valida

const ITER = 600000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, baseKey,
  { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(json)));
const b64 = u => Buffer.from(u).toString("base64");
writeFileSync("data.enc.json", JSON.stringify({ v: 1, kdf: "PBKDF2-SHA256", iterations: ITER, salt: b64(salt), iv: b64(iv), data: b64(ct) }) + "\n");
console.log(`data.enc.json escrito (${ct.length} bytes cifrados)`);
