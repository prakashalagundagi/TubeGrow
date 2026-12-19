/* ==========================================
   TubeGrow Service Worker
   Version 3.0
   ========================================== */

"use strict";

const CACHE_PREFIX = "tubegrow-";
const CACHE_NAME = "tubegrow-v3.0.0";

const APP_FILES = [
    "./index.html",
    "./style.css",
    "./seo.js",
    "./analytics.js",
    "./manifest.json"
];

// ==========================================
// INSTALL SERVICE WORKER
// ==========================================

self.addEventListener("install", event => {

    event.waitUntil(
        (async () => {

            const cache = await caches.open(CACHE_NAME);

            await cache.addAll(APP_FILES);

            console.log("[TubeGrow] Application cached");

            await self.skipWaiting();

        })()
    );

});

// ==========================================
// ACTIVATE AND REMOVE OLD CACHES
// ==========================================

self.addEventListener("activate", event => {

    event.waitUntil(
        (async () => {

            const cacheNames = await caches.keys();

            await Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith(CACHE_PREFIX) &&
                        name !== CACHE_NAME
                    )
                    .map(name => caches.delete(name))
            );

            await self.clients.claim();

            console.log("[TubeGrow] Service worker active");

        })()
    );

});

// ==========================================
// NETWORK-FIRST STRATEGY
// ==========================================

async function networkFirst(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        const response = await fetch(request);

        if (response.ok && response.type === "basic") {

            try {
                await cache.put(request, response.clone());
            } catch (error) {
                console.warn("[TubeGrow] Cache write failed");
            }

        }

        return response;

    } catch (error) {

        const cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        if (request.mode === "navigate") {

            const dashboard = await cache.match("./index.html");

            if (dashboard) {
                return dashboard;
            }

            return new Response(
                "TubeGrow is offline. Please reconnect to the internet.",
                {
                    status: 503,
                    headers: {
                        "Content-Type": "text/plain; charset=utf-8"
                    }
                }
            );

        }

        return Response.error();

    }

}

// ==========================================
// REQUEST HANDLING
// ==========================================

self.addEventListener("fetch", event => {

    const request = event.request;
    const url = new URL(request.url);

    // Never cache POST requests.

    if (request.method !== "GET") {
        return;
    }

    // Ignore external services and backend APIs.

    if (url.origin !== self.location.origin) {
        return;
    }

    // Only handle requests inside TubeGrow.

    if (!url.href.startsWith(self.registration.scope)) {
        return;
    }

    if (url.pathname.includes("/api/")) {
        return;
    }

    // Only cache navigation and known application files.

    const allowedFiles = APP_FILES.map(file =>
        new URL(file, self.registration.scope).pathname
    );

    const isAppFile = allowedFiles.includes(url.pathname);

    if (request.mode === "navigate" || isAppFile) {

        event.respondWith(networkFirst(request));

    }

});

// ==========================================
// SERVICE WORKER MESSAGES
// ==========================================

self.addEventListener("message", event => {

    if (event.data?.type === "SKIP_WAITING") {

        event.waitUntil(self.skipWaiting());

    }

    if (event.data?.type === "GET_VERSION") {

        event.source?.postMessage({
            type: "VERSION",
            version: CACHE_NAME
        });

    }

});
