# 🚀 TubeGrow Deployment Guide

This guide explains how to deploy TubeGrow using GitHub Pages,
Render, Docker, or a local development environment.

---

## 1. System Architecture

```mermaid
flowchart LR
    A[User] --> B[GitHub Pages Frontend]
    B --> C[Render Backend API]
    C --> D[YouTube Data API v3]
    D --> C
    C --> B
    B --> E[Audience Analytics Dashboard]
```

### Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js 24 LTS |
| API | YouTube Data API v3 |
| Frontend Hosting | GitHub Pages |
| Backend Hosting | Render |
| Containerization | Docker |
| Web Server | Nginx |
| CI/CD | GitHub Actions |
| Caching | In-memory cache |

---

## 2. Production URLs

| Service | URL |
|---|---|
| Website | https://prakashalagundagi.github.io/TubeGrow/ |
| Backend | https://tubegrow.onrender.com |
| Health Check | https://tubegrow.onrender.com/health |
| Analysis API | https://tubegrow.onrender.com/api/analyze |

---

## 3. Prerequisites

Before deployment, ensure you have:

- GitHub account
- Render account
- Google Cloud account
- YouTube Data API v3 key
- Node.js 24 LTS for local development
- Git installed
- Docker installed if using container deployment

---

## 4. Generate a YouTube API Key

1. Open Google Cloud Console.

   https://console.cloud.google.com/

2. Create a new project.
3. Navigate to APIs & Services.
4. Open the API Library.
5. Search for YouTube Data API v3.
6. Enable the API.
7. Navigate to Credentials.
8. Select Create Credentials.
9. Select API Key.
10. Restrict the key to YouTube Data API v3.

> Never expose the API key in frontend JavaScript,
> public repositories, screenshots, or application logs.

---

## 5. Clone the Repository

```bash
git clone https://github.com/prakashalagundagi/TubeGrow.git

cd TubeGrow
```

### Project Structure

```text
TubeGrow/
├── .github/
│   └── workflows/
│       └── static.yml
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   └── index.html
├── .gitignore
├── docker-compose.yml
├── index.html
├── DEPLOYMENT.md
└── README.md
```

---

## 6. Environment Configuration

Navigate to the backend directory.

```bash
cd backend
```

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### Linux or macOS

```bash
cp .env.example .env
```

Update the `.env` file:

```env
PORT=5000

YOUTUBE_API_KEY=your_private_api_key

FRONTEND_URL=http://localhost:8080,http://127.0.0.1:8080

MAX_COMMENTS=500
```

### Environment Variables

| Variable | Description | Default |
|---|---|---|
| PORT | Backend server port | 5000 |
| YOUTUBE_API_KEY | Private YouTube API key | Required |
| FRONTEND_URL | Allowed frontend origins | GitHub Pages origin |
| MAX_COMMENTS | Maximum sampled comments | 500 |

The `.env` file must never be committed to GitHub.

---

## 7. Local Development

### Start the Backend

```bash
cd backend

npm install

npm start
```

Expected terminal output:

```text
TubeGrow API v2.0
Server running on port 5000
YouTube API configured: true
Maximum comments: 500
Response caching: Enabled
Rate limiting: Enabled
```

### Start the Frontend

Open a second terminal from the project root.

```bash
cd frontend

python -m http.server 8080
```

Python must be installed to use this command.

Open:

```text
http://localhost:8080
```

### Local Services

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| Backend | http://localhost:5000 |
| Health Check | http://localhost:5000/health |

---

## 8. Render Backend Deployment

Open:

https://dashboard.render.com/

### Create a Web Service

1. Sign in to Render.
2. Select New Web Service.
3. Connect your GitHub account.
4. Select the TubeGrow repository.
5. Configure the service using the following settings.

| Setting | Value |
|---|---|
| Name | tubegrow |
| Runtime | Node |
| Branch | master |
| Root Directory | backend |
| Build Command | npm install |
| Start Command | npm start |
| Region | Singapore |
| Instance Type | Free or preferred plan |
| Health Check Path | /health |

### Configure Environment Variables

Add these variables in the Render Environment section:

```env
YOUTUBE_API_KEY=your_private_api_key

FRONTEND_URL=https://prakashalagundagi.github.io

MAX_COMMENTS=500
```

Render automatically provides the production PORT.

Do not include `/TubeGrow/` in FRONTEND_URL because
CORS requires an origin rather than a complete website path.

Save the configuration and deploy the service.

### Verify Deployment

Open:

https://tubegrow.onrender.com/health

Expected response includes:

```json
{
  "status": "online",
  "service": "TubeGrow API",
  "version": "2.0.0",
  "apiConfigured": true,
  "endpoint": "/api/analyze",
  "method": "POST",
  "maxComments": 500,
  "cacheEnabled": true
}
```

Additional runtime fields may also be returned.

---

## 9. GitHub Pages Frontend Deployment

Open the repository settings:

https://github.com/prakashalagundagi/TubeGrow/settings/pages

### Configure GitHub Pages

1. Navigate to Settings.
2. Select Pages.
3. Under Build and deployment, select GitHub Actions.
4. Ensure `.github/workflows/static.yml` exists.
5. Remove the redundant Jekyll deployment workflow.
6. Push or commit the frontend changes to master.

The GitHub Actions workflow automatically:

- Checks out the repository.
- Validates frontend files.
- Creates the public deployment directory.
- Copies frontend assets.
- Uploads the Pages artifact.
- Deploys the website.

Only public frontend files are included in the Pages artifact.

### Production Website

https://prakashalagundagi.github.io/TubeGrow/

---

## 10. Frontend API Configuration

The frontend automatically selects the backend based on
the current hostname.

```javascript
const API_BASE = ["localhost", "127.0.0.1"]
    .includes(window.location.hostname)
    ? "http://localhost:5000"
    : "https://tubegrow.onrender.com";

const API_URL = `${API_BASE}/api/analyze`;
```

The backend URL is public by design.

The YouTube API key must remain on the backend.

---

## 11. Docker Deployment

Ensure Docker and Docker Compose are installed.

Create `backend/.env` with a valid YouTube API key before
starting the containers.

### Start Containers

```bash
docker compose up -d
```

### Check Container Status

```bash
docker compose ps
```

### View Backend Logs

```bash
docker compose logs -f backend
```

### View Frontend Logs

```bash
docker compose logs -f frontend
```

### Restart Services

```bash
docker compose restart
```

### Stop Services

```bash
docker compose down
```

### Docker Architecture

```mermaid
flowchart LR
    A[Browser] --> B[Nginx Frontend]
    A --> C[Node.js Backend]
    C --> D[YouTube Data API]
    D --> C
    C --> A
```

| Container | Port |
|---|---|
| tubegrow-frontend | 8080 |
| tubegrow-backend | 5000 |

Docker is optional for the hosted production deployment.

---

## 12. API Documentation

### Health Check

```http
GET /health
```

Alternative health endpoints:

```http
GET /
GET /api/health
```

### Analyze Video

```http
POST /api/analyze
Content-Type: application/json
```

### Request Body

```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

Supported inputs include:

- Standard YouTube video URLs
- YouTube Shorts URLs
- Shortened youtu.be URLs
- YouTube embed URLs
- YouTube live video URLs
- Valid 11-character video IDs

### Example Response

The following response contains illustrative values.

```json
{
  "success": true,
  "videoId": "dQw4w9WgXcQ",
  "metadata": {
    "title": "Example Video",
    "channelTitle": "Example Channel",
    "views": 100000,
    "likes": 5000,
    "commentCount": 500,
    "engagementRate": 5.5
  },
  "comments": [],
  "sampledCommentCount": 0,
  "commentWarning": "",
  "cached": false
}
```

Actual video statistics and comment data vary.

---

## 13. API Testing

### PowerShell

```powershell
$body = @{
    url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "https://tubegrow.onrender.com/api/analyze" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
```

### Linux or macOS

```bash
curl -X POST \
  https://tubegrow.onrender.com/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

### Test CORS Configuration

```bash
curl -i -X OPTIONS \
  https://tubegrow.onrender.com/api/analyze \
  -H "Origin: https://prakashalagundagi.github.io" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"
```

Expected response headers include:

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://prakashalagundagi.github.io
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

---

## 14. Performance and Resource Protection

TubeGrow includes the following backend protections.

| Feature | Configuration |
|---|---|
| Response cache | 10 minutes |
| Maximum cached videos | 100 |
| Rate limit | 10 requests/minute per detected IP |
| Concurrent unique analyses | 5 |
| Maximum sampled comments | 500 |
| Maximum request body | 8 KB |
| YouTube request timeout | 12 seconds |
| Duplicate request handling | Shared pending request |
| Memory cleanup | Every 60 seconds |

These protections operate in memory and reset when the
backend restarts.

They reduce unnecessary API requests but do not guarantee
protection against all forms of API abuse.

---

## 15. Security Best Practices

- Keep the YouTube API key on the backend.
- Never commit the `.env` file.
- Restrict the API key to YouTube Data API v3.
- Configure approved frontend origins.
- Validate incoming YouTube URLs.
- Limit incoming request sizes.
- Apply API rate limiting.
- Avoid logging private credentials.
- Render comments using safe text-based DOM methods.
- Sanitize exported CSV values.
- Monitor YouTube API quota usage.
- Rotate compromised API keys immediately.

CORS is a browser security mechanism and is not a substitute
for authentication or comprehensive API abuse protection.

---

## 16. Troubleshooting

### Backend Not Responding

Check the health endpoint:

```text
https://tubegrow.onrender.com/health
```

Review the Render deployment logs and confirm that
the start command is `npm start`.

### API Key Missing

Confirm that the following environment variable exists:

```env
YOUTUBE_API_KEY=your_private_api_key
```

The health endpoint should return:

```json
{
  "apiConfigured": true
}
```

### CORS Error

Verify the production frontend origin:

```env
FRONTEND_URL=https://prakashalagundagi.github.io
```

Redeploy the backend after updating environment variables.

### YouTube API Quota Exceeded

- Check Google Cloud Console quota usage.
- Avoid repeated unnecessary requests.
- Reduce MAX_COMMENTS if appropriate.
- Wait for the quota to reset.

### Comments Disabled

Some YouTube videos disable comments.

TubeGrow can still display available video metadata
and performance statistics.

### GitHub Pages 404 Error

- Verify GitHub Pages is configured to use GitHub Actions.
- Confirm the root index.html exists.
- Confirm frontend/index.html exists.
- Check the latest GitHub Actions deployment.
- Ensure static.yml is the only Pages deployment workflow.

### Slow First Request

Render free services may become inactive after periods
without traffic.

The first request may take longer while the backend starts.

### Docker Backend Unavailable

```bash
docker compose ps

docker compose logs backend
```

Verify that `backend/.env` exists and contains a valid API key.

---

## 17. Deployment Checklist

- [ ] YouTube Data API v3 enabled
- [ ] Private API key configured
- [ ] Environment variables configured
- [ ] Backend deployed successfully
- [ ] Health endpoint responding
- [ ] Frontend API URL configured
- [ ] GitHub Actions workflow successful
- [ ] GitHub Pages website accessible
- [ ] CORS configuration verified
- [ ] Video analysis tested
- [ ] Sentiment dashboard tested
- [ ] Comment filtering tested
- [ ] CSV export tested
- [ ] Mobile responsiveness verified
- [ ] No private credentials committed

---

## 18. Known Limitations

- Sentiment analysis is rule-based and primarily English-focused.
- Sarcasm and multilingual comments may be classified incorrectly.
- Analysis is limited to sampled top-level comments.
- Keyword frequency does not represent global YouTube trends.
- Relevance-based comment sampling may introduce bias.
- YouTube API quota restrictions apply.
- Render free services may experience cold starts.
- In-memory caching is not persistent.
- Public video statistics are not equivalent to private
  YouTube Studio analytics.

---

## 19. Future Improvements

- Multilingual sentiment analysis
- Machine learning-based sentiment classification
- Competitor video comparison
- Channel-level analytics
- Persistent analytics history
- Advanced SEO recommendations
- Authentication and user accounts
- Distributed caching
- Automated backend testing
- Downloadable analytics reports

---

## 20. Developer

**Prakash Alagundagi**

- GitHub: https://github.com/prakashalagundagi
- Portfolio: https://prakashalagundagi.github.io/My-Website-/
- Project: https://github.com/prakashalagundagi/TubeGrow

---

<div align="center">

### Built for YouTube Creators

**TubeGrow — Turn Audience Feedback Into Actionable Insights**

</div>
