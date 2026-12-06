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

  envFile.split(/\r?\n/).forEach((line) => {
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

const port = Number(process.env.PORT || 5000);

const youtubeApiKey = (
  process.env.YOUTUBE_API_KEY || ""
).trim();

const allowedOrigin = (
  process.env.FRONTEND_URL ||
  "https://prakashalagundagi.github.io"
).trim().replace(/\/+$/, "");

// ==========================================
// JSON RESPONSE AND CORS
// ==========================================

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store"
  });

  response.end(
    status === 204 ? undefined : JSON.stringify(payload)
  );
}

// ==========================================
// YOUTUBE URL VALIDATION
// ==========================================

function getVideoId(value) {
  const input = String(value || "").trim();

  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const url = new URL(input);

    if (!["https:", "http:"].includes(url.protocol)) {
      return null;
    }

    const host = url.hostname.toLowerCase();

    let id = null;

    if (host === "youtu.be") {
      id = url.pathname.split("/")[1];

    } else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com"
      ].includes(host)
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
// YOUTUBE API REQUEST
// ==========================================

async function youtubeRequest(endpoint) {
  const response = await fetch(endpoint, {
    signal: AbortSignal.timeout(15000)
  });

  const body = await response.text();

  let data;

  try {
    data = JSON.parse(body);
  } catch {
    throw new Error("Invalid response from YouTube API.");
  }

  if (!response.ok) {
    const reason =
      data?.error?.errors?.[0]?.reason || "";

    const message =
      data?.error?.message || "";

    if (reason === "commentsDisabled") {
      const error = new Error(
        "Comments are disabled for this video."
      );

      error.code = "COMMENTS_DISABLED";

      throw error;
    }

    if (
      reason === "quotaExceeded" ||
      reason === "dailyLimitExceeded"
    ) {
      throw new Error(
        "YouTube API quota exceeded. Try again later."
      );
    }

    if (
      reason === "keyInvalid" ||
      /API key not valid/i.test(message)
    ) {
      throw new Error(
        "Invalid YouTube API key. Check Render environment variables."
      );
    }

    if (
      data?.error?.details?.some(
        (detail) =>
          detail?.reason === "API_KEY_SERVICE_BLOCKED"
      ) ||
      /has not been used|disabled|enable it/i.test(message)
    ) {
      throw new Error(
        "Enable YouTube Data API v3 in Google Cloud and check API key restrictions."
      );
    }

    throw new Error(
      message || `YouTube API error (${response.status})`
    );
  }

  return data;
}

// ==========================================
// FETCH YOUTUBE COMMENTS
// ==========================================

async function fetchAllComments(videoId, query) {
  const comments = [];

  let pageToken = "";
  let pageCount = 0;

  // Fetch up to 500 top-level comments.
  const maxPages = 5;

  do {
    const pageQuery = pageToken
      ? `&pageToken=${encodeURIComponent(pageToken)}`
      : "";

    const endpoint =
      `https://www.googleapis.com/youtube/v3/commentThreads` +
      `?part=snippet` +
      `&videoId=${videoId}` +
      `&maxResults=100` +
      `&order=relevance` +
      `&textFormat=plainText` +
      `&${query}${pageQuery}`;

    const data = await youtubeRequest(endpoint);

    for (const comment of data.items || []) {
      const snippet =
        comment?.snippet?.topLevelComment?.snippet;

      if (!snippet) continue;

      const text =
        snippet.textOriginal ||
        snippet.textDisplay ||
        "";

      if (!text.trim()) continue;

      comments.push({
        authorName:
          snippet.authorDisplayName || "Anonymous",

        likes:
          Number(snippet.likeCount) || 0,

        text,

        publishedAt:
          snippet.publishedAt || ""
      });
    }

    pageToken = data.nextPageToken || "";

    pageCount++;

  } while (pageToken && pageCount < maxPages);

  // Remove duplicate comments.

  const uniqueComments = new Map();

  for (const comment of comments) {
    const key = JSON.stringify([
      comment.authorName,
      comment.text
    ]);

    if (!uniqueComments.has(key)) {
      uniqueComments.set(key, comment);
    }
  }

  return Array.from(uniqueComments.values());
}

// ==========================================
// ANALYZE YOUTUBE VIDEO
// ==========================================

async function analyzeVideo(videoUrl) {
  if (!youtubeApiKey) {
    throw new Error(
      "YOUTUBE_API_KEY is missing from Render environment variables."
    );
  }

  const videoId = getVideoId(videoUrl);

  if (!videoId) {
    throw new Error(
      "Please enter a valid YouTube video URL."
    );
  }

  const query =
    `key=${encodeURIComponent(youtubeApiKey)}`;

  const metadataData = await youtubeRequest(
    `https://www.googleapis.com/youtube/v3/videos` +
    `?part=snippet,statistics&id=${videoId}&${query}`
  );

  const item = metadataData.items?.[0];

  if (!item) {
    throw new Error(
      "Video not found or unavailable."
    );
  }

  let comments = [];
  let commentWarning = "";

  try {
    comments = await fetchAllComments(videoId, query);

  } catch (error) {
    commentWarning =
      error instanceof Error
        ? error.message
        : "Unable to fetch comments.";

    console.warn(
      "Comment fetching failed:",
      commentWarning
    );
  }

  const viewCount =
    Number(item.statistics?.viewCount) || 0;

  const likeCount =
    Number(item.statistics?.likeCount) || 0;

  const commentCount =
    Number(item.statistics?.commentCount) || 0;

  const engagementRate = viewCount > 0
    ? ((likeCount + commentCount) / viewCount) * 100
    : 0;

  return {
    success: true,

    videoId,

    comments,

    commentWarning,

    sampledCommentCount: comments.length,

    metadata: {
      title:
        item.snippet?.title ||
        "YouTube Video Analysis",

      channelTitle:
        item.snippet?.channelTitle ||
        "Unknown Channel",

      description:
        item.snippet?.description || "",

      publishedAt:
        item.snippet?.publishedAt || "",

      thumbnail:
        item.snippet?.thumbnails?.high?.url ||
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,

      viewCount,

      likeCount,

      commentCount,

      engagementRate:
        Number(engagementRate.toFixed(2))
    }
  };
}

// ==========================================
// CREATE HTTP SERVER
// ==========================================

const server = http.createServer(
  async (request, response) => {

    // Handle CORS preflight.

    if (request.method === "OPTIONS") {
      sendJson(response, 204, {});
      return;
    }

    // Health check endpoint.

    if (
      request.method === "GET" &&
      (
        request.url === "/" ||
        request.url === "/health"
      )
    ) {
      sendJson(response, 200, {
        status: "online",
        service: "TubeGrow API",
        apiConfigured: Boolean(youtubeApiKey),
        endpoint: "/api/analyze",
        method: "POST"
      });

      return;
    }

    // Validate endpoint.

    if (request.url !== "/api/analyze") {
      sendJson(response, 404, {
        error: "Endpoint not found."
      });

      return;
    }

    if (request.method !== "POST") {
      sendJson(response, 405, {
        error: "Use POST to analyze a video."
      });

      return;
    }

    // Receive and process request.

    try {
      let rawBody = "";

      for await (const chunk of request) {
        rawBody += chunk;

        if (rawBody.length > 20000) {
          sendJson(response, 413, {
            error: "Request is too large."
          });

          return;
        }
      }

      const body = JSON.parse(rawBody || "{}");

      // Support different frontend property names.

      const videoUrl =
        body.url ||
        body.videoUrl ||
        body.videoId;

      if (!videoUrl) {
        sendJson(response, 400, {
          error: "YouTube video URL is required."
        });

        return;
      }

      const result = await analyzeVideo(videoUrl);

      sendJson(response, 200, result);

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Video analysis failed.";

      console.error("Analysis error:", message);

      sendJson(response, 400, {
        success: false,
        error: message
      });
    }
  }
);

// ==========================================
// START SERVER
// ==========================================

server.listen(port, "0.0.0.0", () => {
  console.log("==============================");
  console.log("TubeGrow API is running");
  console.log(`Port: ${port}`);
  console.log(`Frontend: ${allowedOrigin}`);
  console.log(
    `YouTube API configured: ${Boolean(youtubeApiKey)}`
  );
  console.log("==============================");
});
