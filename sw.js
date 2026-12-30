"use strict";

const VERSION = "v1";
const PREFIX = "darts-academy-pwa-";
const CORE = PREFIX + "core-" + VERSION;
const RUNTIME = PREFIX + "runtime-" + VERSION;

const CORE_FILES = [
"/",
"/index.html",
"/offline.html",
"/manifest.webmanifest",
"/images/darts-logo.webp",
"/icons/icon-180.png",
"/icons/icon-192.png",
"/icons/icon-512.png",
"/icons/maskable-512.png"
];

const GAME_PAGES = [
"/games/2player.html",
"/dartopoly.html",
"/darts-heist.html",
"/darts-training-academy.html",
"/challenges.html",
"/statistics.html"
];

self.addEventListener("install", event => {
event.waitUntil((async () => {

const cache = await caches.open(CORE);

await cache.addAll(CORE_FILES);

await Promise.allSettled(
GAME_PAGES.map(async path => {

const request = new Request(path, {
cache: "reload"
});

const response = await fetch(request);

if (
response.ok &&
response.headers.get("content-type")
?.includes("text/html")
) {
await cache.put(request, response);
}
})
);

await self.skipWaiting();

})());
});

self.addEventListener("activate", event => {
event.waitUntil((async () => {

const keys = await caches.keys();

await Promise.all(
keys.filter(key =>
key.startsWith(PREFIX) &&
key !== CORE &&
key !== RUNTIME
).map(key => caches.delete(key))
);

await self.clients.claim();

})());
});

async function saveRuntime(request, response) {

const cache = await caches.open(RUNTIME);

await cache.put(request, response);

const keys = await cache.keys();

while (keys.length > 100) {
await cache.delete(keys.shift());
}
}

async function networkFirst(request) {

try {

const response = await fetch(request);

if (
response.ok &&
response.type === "basic" &&
!/no-store/i.test(
response.headers.get("cache-control") || ""
)
) {
try {
await saveRuntime(request, response.clone());
} catch {}
}

return response;

} catch {

const runtime = await caches.open(RUNTIME);
const core = await caches.open(CORE);

const cached =
await runtime.match(request) ||
await core.match(request);

if (cached) return cached;

if (request.mode === "navigate") {

const url = new URL(request.url);

if (
url.pathname === "/" ||
url.pathname === "/index.html"
) {
return await runtime.match("/") ||
await core.match("/");
}

return await core.match("/offline.html") ||
new Response(
"You are offline. Reconnect and try again.",
{
status: 503,
headers: {
"Content-Type": "text/plain"
}
}
);
}

return Response.error();
}
}

self.addEventListener("fetch", event => {

const request = event.request;
const url = new URL(request.url);

if (
request.method !== "GET" ||
url.origin !== self.location.origin ||
request.headers.has("range") ||
url.pathname === "/sw.js" ||
request.cache === "no-store"
) {
return;
}

event.respondWith(networkFirst(request));

});
