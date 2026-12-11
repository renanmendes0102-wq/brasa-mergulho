import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(fileURLToPath(new URL("..", import.meta.url)), "dist");

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(relative(dist, path).split(sep).join("/"));
  }
  return out;
}

const files = walk(dist).filter((file) => file !== "sw.js").sort();
const hash = createHash("sha256");
for (const file of files) {
  hash.update(file);
  hash.update(readFileSync(join(dist, file)));
}
const cache = "brasa-mergulho-" + hash.digest("hex").slice(0, 10);
const rels = files.map((file) => "./" + file);

const source = `/* Gerado por scripts/make-sw.mjs. Caminhos relativos ao sw.js para funcionar em subpastas. */
const CACHE = ${JSON.stringify(cache)};
const RELS = ${JSON.stringify(rels)};

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const urls = RELS.map((rel) => new URL(rel, self.location).href);
    await cache.addAll(urls);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith(handle(req));
});

async function handle(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
  if (cached) return cached;
  try {
    return await fetch(req);
  } catch (err) {
    if (req.mode === "navigate") {
      const index = await cache.match(new URL("./index.html", self.location).href, { ignoreSearch: true, ignoreVary: true });
      if (index) return index;
    }
    throw err;
  }
}
`;

writeFileSync(join(dist, "sw.js"), source);
console.log(`sw.js com ${rels.length} arquivos, cache ${cache}`);
