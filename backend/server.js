import http from "node:http";
import fs from "node:fs";
import { URL } from "node:url";

// ==========================================
// ENVIRONMENT CONFIGURATION
// ==========================================

try {
    const envFile = fs.readFileSync(
        new URL("./.env", import.meta.url),
        "utf8"
    );

    envFile.split(/\r?\n/).forEach(line => {

        const match = line.match(
            /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/
        );

        if (match && !process.env[match[1]]) {

            process.env[match[1]] = match[2].replace(
                /^(['"])(.*)\1$/,
                "$2"
            );

        }

    });

} catch {
    // Render provides environment variables.
}

const PORT = Number(process.env.PORT || 5000);

const YOUTUBE_API_KEY = (
    process.env.YOUTUBE_API_KEY || ""
).trim();

const ALLOWED_ORIGINS = new Set(

    (
        process.env.FRONTEND_URL ||
        "https://prakashalagundagi.github.io"
    )

    .split(",")
    .map(origin => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)

);

const CACHE_TTL = 10 * 60 * 1000;

const MAX_CACHE_SIZE = 100;

const RATE_WINDOW = 60 * 1000;

const RATE_LIMIT = 10;

const MAX_BODY_SIZE = 8192;

const MAX_CONCURRENT_REQUESTS = 5;

const MAX_COMMENTS = Math.min(

    500,

    Math.max(
        1,
        Number(process.env.MAX_COMMENTS) || 500
    )

);

const cache = new Map();

const rateLimits = new Map();

const pendingRequests = new Map();

let activeRequests = 0;


// ==========================================
// CUSTOM API ERROR
// ==========================================

class ApiError extends Error {

    constructor(message, status = 500, code = "API_ERROR") {

        super(message);

        this.status = status;

        this.code = code;

    }

}


// ==========================================
// JSON RESPONSE AND CORS
// ==========================================

function sendJson(req, res, status, payload, extra = {}) {

    const headers = {

        "Content-Type": "application/json; charset=utf-8",

        "Access-Control-Allow-Methods":
            "GET, POST, OPTIONS",

        "Access-Control-Allow-Headers":
            "Content-Type",

        "Access-Control-Max-Age": "600",

        "Cache-Control": "no-store",

        "X-Content-Type-Options": "nosniff",

        "X-Frame-Options": "DENY",

        "Referrer-Policy": "no-referrer",

        "Vary": "Origin",

        ...extra

    };

    const origin = req.headers.origin;

    if (origin && ALLOWED_ORIGINS.has(origin)) {

        headers["Access-Control-Allow-Origin"] = origin;

    }

    res.writeHead(status, headers);

    res.end(

        status === 204

            ? undefined

            : JSON.stringify(payload)

    );

}


// ==========================================
// RATE LIMITING
// ==========================================

function getClientIP(req) {

    if (process.env.RENDER === "true") {

        const forwarded = req.headers["x-forwarded-for"];

        if (typeof forwarded === "string") {

            return forwarded.split(",").at(-1).trim();

        }

    }

    return req.socket.remoteAddress || "unknown";

}

function checkRateLimit(req) {

    const ip = getClientIP(req);

    const now = Date.now();

    let entry = rateLimits.get(ip);

    if (!entry || now >= entry.expiresAt) {

        if (rateLimits.size >= 10000) {

            throw new ApiError(
                "Server is busy. Try again shortly.",
                503,
                "SERVER_BUSY"
            );

        }

        entry = {

            count: 0,

            expiresAt: now + RATE_WINDOW

        };

    }

    entry.count++;

    rateLimits.set(ip, entry);

    if (entry.count > RATE_LIMIT) {

        throw new ApiError(

            "Too many requests. Please wait one minute.",

            429,

            "RATE_LIMIT_EXCEEDED"

        );

    }

}


// ==========================================
// RESPONSE CACHE
// ==========================================

function getCached(videoId) {

    const entry = cache.get(videoId);

    if (!entry) return null;

    if (Date.now() >= entry.expiresAt) {

        cache.delete(videoId);

        return null;

    }

    return entry.data;

}

function setCache(videoId, data) {

    if (cache.size >= MAX_CACHE_SIZE) {

        const oldest = cache.keys().next().value;

        cache.delete(oldest);

    }

    cache.set(videoId, {

        data,

        expiresAt: Date.now() + CACHE_TTL

    });

}


// ==========================================
// PERIODIC MEMORY CLEANUP
// ==========================================

setInterval(() => {

    const now = Date.now();

    for (const [key, entry] of cache) {

        if (now >= entry.expiresAt) {

            cache.delete(key);

        }

    }

    for (const [key, entry] of rateLimits) {

        if (now >= entry.expiresAt) {

            rateLimits.delete(key);

        }

    }

}, 60000).unref();


// ==========================================
// YOUTUBE URL VALIDATION
// ==========================================

function getVideoId(value) {

    let input = String(value || "").trim();

    if (/^[A-Za-z0-9_-]{11}$/.test(input)) {

        return input;

    }

    try {

        if (!/^https?:\/\//i.test(input)) {

            input = "https://" + input;

        }

        const url = new URL(input);

        if (!["https:", "http:"].includes(url.protocol)) {

            return null;

        }

        const host = url.hostname.toLowerCase();

        let id = "";

        if (host === "youtu.be") {

            id = url.pathname.split("/")[1];

        } else if (

            host === "youtube.com" ||

            host.endsWith(".youtube.com")

        ) {

            if (url.pathname === "/watch") {

                id = url.searchParams.get("v");

            } else if (

                /^\/(shorts|embed|live)\//.test(url.pathname)

            ) {

                id = url.pathname.split("/")[2];

            }

        }

        return /^[A-Za-z0-9_-]{11}$/.test(id || "")

            ? id

            : null;

    } catch {

        return null;

    }

}


// ==========================================
// SAFE REQUEST BODY PARSING
// ==========================================

async function readBody(req) {

    const contentType = req.headers["content-type"] || "";

    if (!contentType.toLowerCase().startsWith("application/json")) {

        throw new ApiError(

            "Content-Type must be application/json.",

            415,

            "INVALID_CONTENT_TYPE"

        );

    }

    const declaredLength = Number(
        req.headers["content-length"] || 0
    );

    if (declaredLength > MAX_BODY_SIZE) {

        req.resume();

        throw new ApiError(

            "Request body is too large.",

            413,

            "BODY_TOO_LARGE"

        );

    }

    const chunks = [];

    let size = 0;

    for await (const chunk of req) {

        size += chunk.length;

        if (size > MAX_BODY_SIZE) {

            throw new ApiError(

                "Request body is too large.",

                413,

                "BODY_TOO_LARGE"

            );

        }

        chunks.push(chunk);

    }

    try {

        const body = JSON.parse(

            Buffer.concat(chunks).toString("utf8")

        );

        if (!body || typeof body !== "object" || Array.isArray(body)) {

            throw new Error("Invalid body");

        }

        return body;

    } catch {

        throw new ApiError(

            "Invalid JSON request body.",

            400,

            "INVALID_JSON"

        );

    }

}


// ==========================================
// YOUTUBE API REQUEST
// ==========================================

async function youtubeRequest(resource, params) {

    const endpoint = new URL(

        `https://www.googleapis.com/youtube/v3/${resource}`

    );

    for (const [key, value] of Object.entries(params)) {

        endpoint.searchParams.set(key, String(value));

    }

    endpoint.searchParams.set("key", YOUTUBE_API_KEY);

    let response;

    let data;

    try {

        response = await fetch(endpoint, {

            signal: AbortSignal.timeout(12000)

        });

        data = await response.json();

    } catch (error) {

        if (

            error.name === "TimeoutError" ||

            error.name === "AbortError"

        ) {

            throw new ApiError(

                "YouTube API request timed out.",

                504,

                "YOUTUBE_TIMEOUT"

            );

        }

        throw new ApiError(

            "Unable to communicate with YouTube API.",

            502,

            "YOUTUBE_CONNECTION_ERROR"

        );

    }

    if (!response.ok) {

        const reason =

            data?.error?.errors?.[0]?.reason || "";

        const message =

            data?.error?.message || "";

        if (reason === "commentsDisabled") {

            throw new ApiError(

                "Comments are disabled for this video.",

                403,

                "COMMENTS_DISABLED"

            );

        }

        if (

            reason === "quotaExceeded" ||

            reason === "dailyLimitExceeded"

        ) {

            throw new ApiError(

                "YouTube API quota exceeded. Try again later.",

                503,

                "QUOTA_EXCEEDED"

            );

        }

        if (

            reason === "keyInvalid" ||

            /API key not valid/i.test(message)

        ) {

            throw new ApiError(

                "YouTube API configuration is invalid.",

                503,

                "INVALID_API_KEY"

            );

        }

        if (

            reason === "accessNotConfigured" ||

            data?.error?.details?.some(

                detail =>

                    detail?.reason === "API_KEY_SERVICE_BLOCKED" ||

                    detail?.reason === "SERVICE_DISABLED"

            )

        ) {

            throw new ApiError(

                "YouTube Data API v3 is unavailable or restricted.",

                503,

                "API_NOT_ENABLED"

            );

        }

        if (response.status === 404) {

            throw new ApiError(

                "Video not found or unavailable.",

                404,

                "VIDEO_NOT_FOUND"

            );

        }

        if (response.status === 429) {

            throw new ApiError(

                "YouTube API is temporarily rate limited.",

                503,

                "YOUTUBE_RATE_LIMIT"

            );

        }

        throw new ApiError(

            "YouTube API could not complete the request.",

            502,

            "YOUTUBE_API_ERROR"

        );

    }

    return data;

}


// ==========================================
// FETCH VIDEO COMMENTS
// ==========================================

async function fetchComments(videoId) {

    const comments = [];

    const seen = new Set();

    let pageToken = "";

    let warning = "";

    let pages = 0;

    do {

        try {

            const params = {

                part: "snippet",

                videoId,

                maxResults: Math.min(

                    100,

                    MAX_COMMENTS - comments.length

                ),

                order: "relevance",

                textFormat: "plainText"

            };

            if (pageToken) {

                params.pageToken = pageToken;

            }

            const data = await youtubeRequest(

                "commentThreads",

                params

            );

            for (const item of data.items || []) {

                const comment = item?.snippet?.topLevelComment;

                const snippet = comment?.snippet;

                if (!snippet) continue;

                const text = String(

                    snippet.textOriginal ||

                    snippet.textDisplay ||

                    ""

                );

                if (!text.trim()) continue;

                const id = comment.id || item.id;

                if (id && seen.has(id)) continue;

                if (id) seen.add(id);

                comments.push({

                    id: id || "",

                    authorName:

                        snippet.authorDisplayName || "Anonymous",

                    text,

                    likes:

                        Number(snippet.likeCount) || 0,

                    publishedAt:

                        snippet.publishedAt || "",

                    replyCount:

                        Number(item.snippet.totalReplyCount) || 0

                });

                if (comments.length >= MAX_COMMENTS) {

                    break;

                }

            }

            pageToken = data.nextPageToken || "";

            pages++;

        } catch (error) {

            if (error.code === "COMMENTS_DISABLED") {

                warning = "Comments are disabled for this video.";

                break;

            }

            if (comments.length > 0) {

                warning =

                    "Only partial comments were retrieved. " +

                    error.message;

                break;

            }

            warning = error.message;

            break;

        }

    } while (

        pageToken &&

        comments.length < MAX_COMMENTS &&

        pages < 5

    );

    return {

        comments,

        warning

    };

}


// ==========================================
// FETCH VIDEO METADATA
// ==========================================

async function analyzeVideo(videoId) {

    if (!YOUTUBE_API_KEY) {

        throw new ApiError(

            "YOUTUBE_API_KEY is missing from server configuration.",

            503,

            "MISSING_API_KEY"

        );

    }

    const videoData = await youtubeRequest(

        "videos",

        {

            part: "snippet,statistics,contentDetails",

            id: videoId

        }

    );

    const item = videoData.items?.[0];

    if (!item) {

        throw new ApiError(

            "Video not found, private or unavailable.",

            404,

            "VIDEO_NOT_FOUND"

        );

    }

    const snippet = item.snippet || {};

    const statistics = item.statistics || {};

    const views = Number(statistics.viewCount) || 0;

    const likes = Number(statistics.likeCount) || 0;

    const commentCount = Number(statistics.commentCount) || 0;

    const engagementRate = views > 0

        ? Number(

            ((likes + commentCount) / views * 100).toFixed(2)

        )

        : 0;

    const thumbnail =

        snippet.thumbnails?.maxres?.url ||

        snippet.thumbnails?.high?.url ||

        snippet.thumbnails?.medium?.url ||

        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    const result = await fetchComments(videoId);

    return {

        success: true,

        videoId,

        metadata: {

            videoId,

            title: snippet.title || "Untitled Video",

            channelTitle: snippet.channelTitle || "Unknown Channel",

            channelId: snippet.channelId || "",

            description: snippet.description || "",

            publishedAt: snippet.publishedAt || "",

            thumbnail,

            duration: item.contentDetails?.duration || "",

            tags: snippet.tags || [],

            views,

            likes,

            commentCount,

            viewCount: views,

            likeCount: likes,

            engagementRate

        },

        comments: result.comments,

        sampledCommentCount: result.comments.length,

        commentWarning: result.warning,

        sampling: {

            order: "relevance",

            type: "top-level comments",

            maximum: MAX_COMMENTS

        },

        analyzedAt: new Date().toISOString()

    };

}


// ==========================================
// CACHING AND CONCURRENT REQUEST CONTROL
// ==========================================

async function getAnalysis(videoId) {

    const cached = getCached(videoId);

    if (cached) {

        return {

            ...cached,

            cached: true

        };

    }

    // Reuse an existing request for the same video.

    if (pendingRequests.has(videoId)) {

        const result = await pendingRequests.get(videoId);

        return {

            ...result,

            cached: false

        };

    }

    if (activeRequests >= MAX_CONCURRENT_REQUESTS) {

        throw new ApiError(

            "Server is busy. Please try again shortly.",

            503,

            "SERVER_BUSY"

        );

    }

    activeRequests++;

    const task = analyzeVideo(videoId);

    pendingRequests.set(videoId, task);

    try {

        const result = await task;

        // Avoid caching incomplete results.

        if (!result.commentWarning) {

            setCache(videoId, result);

        }

        return {

            ...result,

            cached: false

        };

    } finally {

        activeRequests--;

        pendingRequests.delete(videoId);

    }

}


// ==========================================
// HTTP SERVER
// ==========================================

const server = http.createServer(async (req, res) => {

    const startedAt = Date.now();

    try {

        const pathname = new URL(

            req.url,

            "http://localhost"

        ).pathname;

        const origin = req.headers.origin;

        // Reject unapproved browser origins.

        if (origin && !ALLOWED_ORIGINS.has(origin)) {

            return sendJson(req, res, 403, {

                success: false,

                error: "Origin is not allowed."

            });

        }

        // Handle CORS preflight.

        if (req.method === "OPTIONS") {

            return sendJson(req, res, 204, null);

        }

        // ==================================
        // HEALTH CHECK
        // ==================================

        if (

            req.method === "GET" &&

            ["/", "/health", "/api/health"].includes(pathname)

        ) {

            return sendJson(req, res, 200, {

                status: "online",

                service: "TubeGrow API",

                version: "2.0.0",

                apiConfigured: Boolean(YOUTUBE_API_KEY),

                endpoint: "/api/analyze",

                method: "POST",

                maxComments: MAX_COMMENTS,

                cacheEnabled: true,

                uptime: Math.floor(process.uptime())

            });

        }

        // ==================================
        // VIDEO ANALYSIS ENDPOINT
        // ==================================

        if (pathname === "/api/analyze") {

            if (req.method !== "POST") {

                return sendJson(req, res, 405, {

                    success: false,

                    error: "Use POST /api/analyze."

                }, {

                    "Allow": "POST, OPTIONS"

                });

            }

            checkRateLimit(req);

            const body = await readBody(req);

            const input =

                body.url ||

                body.videoUrl ||

                body.videoId;

            const videoId = getVideoId(input);

            if (!videoId) {

                throw new ApiError(

                    "Please enter a valid YouTube video URL or ID.",

                    400,

                    "INVALID_VIDEO_URL"

                );

            }

            const result = await getAnalysis(videoId);

            console.log(JSON.stringify({

                event: "analysis_completed",

                videoId,

                comments: result.sampledCommentCount,

                cached: result.cached,

                durationMs: Date.now() - startedAt

            }));

            return sendJson(req, res, 200, result);

        }

        // ==================================
        // UNKNOWN ENDPOINT
        // ==================================

        return sendJson(req, res, 404, {

            success: false,

            error: "Endpoint not found."

        });

    } catch (error) {

        const status = error instanceof ApiError

            ? error.status

            : 500;

        const message = error instanceof ApiError

            ? error.message

            : "An unexpected server error occurred.";

        console.error(JSON.stringify({

            event: "request_failed",

            code: error.code || "INTERNAL_ERROR",

            status,

            durationMs: Date.now() - startedAt

        }));

        if (!res.headersSent && !res.destroyed) {

            const headers = status === 429

                ? { "Retry-After": "60" }

                : {};

            sendJson(req, res, status, {

                success: false,

                error: message,

                code: error.code || "INTERNAL_ERROR"

            }, headers);

        }

    }

});


// ==========================================
// SERVER CONFIGURATION
// ==========================================

server.requestTimeout = 15000;

server.headersTimeout = 10000;

server.keepAliveTimeout = 5000;

server.setTimeout(90000, socket => {

    socket.destroy();

});


// ==========================================
// START SERVER
// ==========================================

server.listen(PORT, "0.0.0.0", () => {

    console.log("====================================");

    console.log("TubeGrow API v2.0");

    console.log(`Server running on port ${PORT}`);

    console.log(

        `YouTube API configured: ${Boolean(YOUTUBE_API_KEY)}`

    );

    console.log(`Maximum comments: ${MAX_COMMENTS}`);

    console.log("Response caching: Enabled");

    console.log("Rate limiting: Enabled");

    console.log("====================================");

});


// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

function shutdown() {

    console.log("Shutting down TubeGrow API...");

    server.close(() => {

        process.exit(0);

    });

    setTimeout(() => {

        process.exit(1);

    }, 10000).unref();

}

process.on("SIGTERM", shutdown);

process.on("SIGINT", shutdown);
