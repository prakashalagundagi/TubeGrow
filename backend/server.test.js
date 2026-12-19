/* ==========================================
   TubeGrow Backend Automated Testing
   Version 3.0
   ========================================== */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const PORT = 15987;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const ALLOWED_ORIGIN =
    "https://prakashalagundagi.github.io";

let serverProcess;

// ==========================================
// START TEST SERVER
// ==========================================

before(async () => {

    const serverPath = fileURLToPath(
        new URL("./server.js", import.meta.url)
    );

    serverProcess = spawn(
        process.execPath,
        [serverPath],
        {
            env: {
                ...process.env,
                PORT: String(PORT),
                YOUTUBE_API_KEY: "test-placeholder-key",
                FRONTEND_URL: ALLOWED_ORIGIN,
                MAX_COMMENTS: "100",
                RENDER: "false"
            },
            stdio: "ignore"
        }
    );

    for (let attempt = 0; attempt < 50; attempt++) {

        if (serverProcess.exitCode !== null) {
            throw new Error("Test server exited unexpectedly.");
        }

        try {

            const response = await fetch(
                `${BASE_URL}/health`,
                {
                    signal: AbortSignal.timeout(1000)
                }
            );

            if (response.ok) return;

        } catch {
            // Wait for server startup.
        }

        await new Promise(resolve =>
            setTimeout(resolve, 200)
        );
    }

    throw new Error("Test server failed to start.");

});

// ==========================================
// STOP TEST SERVER
// ==========================================

after(() => {

    if (serverProcess && serverProcess.exitCode === null) {
        serverProcess.kill("SIGTERM");
    }

});

// ==========================================
// REQUEST HELPER
// ==========================================

async function request(path, options = {}) {

    const response = await fetch(
        `${BASE_URL}${path}`,
        {
            ...options,
            signal: AbortSignal.timeout(5000)
        }
    );

    const data = response.status === 204
        ? null
        : await response.json();

    return {
        status: response.status,
        headers: response.headers,
        data
    };
}

function post(path, body) {

    return request(path, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

}

// ==========================================
// TEST 1: HEALTH CHECK
// ==========================================

test("Backend health endpoint works", async () => {

    const result = await request("/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.status, "online");

});

// ==========================================
// TEST 2: ROOT ENDPOINT
// ==========================================

test("Root endpoint responds successfully", async () => {

    const result = await request("/");

    assert.equal(result.status, 200);

});

// ==========================================
// TEST 3: API HEALTH
// ==========================================

test("API health endpoint works", async () => {

    const result = await request("/api/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.status, "online");

});

// ==========================================
// TEST 4: API CONFIGURATION
// ==========================================

test("API configuration is detected", async () => {

    const result = await request("/health");

    assert.equal(result.data.apiConfigured, true);

});

// ==========================================
// TEST 5: COMMENT CONFIGURATION
// ==========================================

test("Maximum comment configuration is respected", async () => {

    const result = await request("/health");

    assert.equal(result.data.maxComments, 100);

});

// ==========================================
// TEST 6: INVALID VIDEO URL
// ==========================================

test("Invalid video URL is rejected", async () => {

    const result = await post("/api/analyze", {
        url: "invalid-video-url"
    });

    assert.equal(result.status, 400);
    assert.equal(result.data.success, false);

});

// ==========================================
// TEST 7: EMPTY REQUEST
// ==========================================

test("Empty analysis request is rejected", async () => {

    const result = await post("/api/analyze", {});

    assert.equal(result.status, 400);
    assert.equal(result.data.success, false);

});

// ==========================================
// TEST 8: INVALID JSON
// ==========================================

test("Malformed JSON is rejected", async () => {

    const result = await request("/api/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: "{invalid-json"
    });

    assert.equal(result.status, 400);

});

// ==========================================
// TEST 9: INVALID CONTENT TYPE
// ==========================================

test("Unsupported content type is rejected", async () => {

    const result = await request("/api/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "text/plain"
        },
        body: "invalid"
    });

    assert.equal(result.status, 415);

});

// ==========================================
// TEST 10: INVALID HTTP METHOD
// ==========================================

test("Analysis endpoint rejects GET requests", async () => {

    const result = await request("/api/analyze");

    assert.equal(result.status, 405);

});

// ==========================================
// TEST 11: UNKNOWN ENDPOINT
// ==========================================

test("Unknown endpoints return 404", async () => {

    const result = await request("/api/unknown");

    assert.equal(result.status, 404);

});

// ==========================================
// TEST 12: ALLOWED CORS ORIGIN
// ==========================================

test("Approved frontend origin is allowed", async () => {

    const result = await request("/health", {
        headers: {
            Origin: ALLOWED_ORIGIN
        }
    });

    assert.equal(result.status, 200);

    assert.equal(
        result.headers.get("access-control-allow-origin"),
        ALLOWED_ORIGIN
    );

});

// ==========================================
// TEST 13: BLOCKED CORS ORIGIN
// ==========================================

test("Unapproved frontend origin is rejected", async () => {

    const result = await request("/health", {
        headers: {
            Origin: "https://untrusted.example"
        }
    });

    assert.equal(result.status, 403);

});

// ==========================================
// TEST 14: CORS PREFLIGHT
// ==========================================

test("CORS preflight works correctly", async () => {

    const result = await request("/api/analyze", {
        method: "OPTIONS",
        headers: {
            Origin: ALLOWED_ORIGIN,
            "Access-Control-Request-Method": "POST"
        }
    });

    assert.equal(result.status, 204);

});

// ==========================================
// TEST 15: SECURITY HEADERS
// ==========================================

test("Security headers are present", async () => {

    const result = await request("/health");

    assert.equal(
        result.headers.get("x-content-type-options"),
        "nosniff"
    );

    assert.equal(
        result.headers.get("x-frame-options"),
        "DENY"
    );

});

// ==========================================
// TEST 16: LARGE REQUEST BODY
// ==========================================

test("Oversized requests are rejected", async () => {

    const result = await post("/api/analyze", {
        url: "x".repeat(10000)
    });

    assert.equal(result.status, 413);

});

// ==========================================
// TEST 17: CACHE CONFIGURATION
// ==========================================

test("Response caching is enabled", async () => {

    const result = await request("/health");

    assert.equal(result.data.cacheEnabled, true);

});
