# 🚀 TubeGrow - YouTube Creator Growth Tool

> Build Better Content. Understand Your Audience. Grow Smarter.

TubeGrow is a web application designed to help YouTube creators optimize their content, analyze video performance, understand audience feedback, and discover growth opportunities.

---

## ✨ Features

- **SEO Generator** — Generate optimized titles, descriptions, tags, and thumbnail text.
- **Video Analysis** — Analyze YouTube video performance metrics.
- **Comment Sentiment Analysis** — Understand audience feedback.
- **Audience Insights** — Discover audience sentiment and engagement patterns.
- **Creator Dashboard** — Access video analytics through a modern interface.
- **Keyword Analysis** — Identify frequently used keywords in audience comments.
- **Dark and Light Mode** — Switch between personalized themes.

---

## 🎨 Enhanced Creator Dashboard

The redesigned TubeGrow dashboard introduces a modern, responsive, and user-friendly analytics experience.

### Dashboard Features

- Premium modern light theme
- Dark mode with saved preferences
- Responsive sidebar navigation
- Mobile, tablet, and desktop compatibility
- YouTube URL and video ID validation
- Video thumbnail preview
- Channel and video information
- Animated analytics progress bars
- Real-time comment search
- Sentiment-based comment filtering
- Loading animations
- Toast notifications
- Improved error handling

---

## 📊 Video Performance Analytics

| Metric | Description |
|--------|-------------|
| 👁️ Total Views | Number of video views |
| 👍 Total Likes | Number of video likes |
| 💬 Total Comments | Number of video comments |
| 📈 Engagement Rate | Likes and comments relative to views |
| 🎯 Audience Score | Overall sentiment score of sampled comments |
| 🔑 Keywords | Frequently used words in sampled comments |

### Engagement Rate Formula

```text
Engagement Rate = ((Likes + Comments) / Views) × 100
```

### Audience Sentiment

TubeGrow classifies audience comments into three categories:

| Sentiment | Description |
|-----------|-------------|
| 🟢 Positive | Appreciation and positive feedback |
| 🔴 Negative | Criticism and negative feedback |
| ⚪ Neutral | General or neutral feedback |

Sentiment classification uses lightweight, rule-based text analysis.

---

## 🛠️ Tech Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- CSS Grid and Flexbox
- Google Fonts
- Responsive Web Design
- Dark and Light Mode

### Backend

- Node.js
- REST API
- Environment Variables
- Server-side API Proxy

### External APIs

- YouTube Data API V3

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm

---

## ⚙️ Getting Started

### Prerequisites

- Node.js (v16 or above)
- npm
- Git
- YouTube Data API Key

### 1. Clone the Repository

```bash
git clone https://github.com/prakashalagundagi/TubeGrow.git

cd TubeGrow
```

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure the required environment variables.

```env
YOUTUBE_API_KEY=your_youtube_api_key
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Never expose your API key in frontend source code or commit your `.env` file to GitHub.

### 3. Start the Backend

```bash
cd backend

npm install

npm start
```

### 4. Start the Frontend

Open another terminal from the project root.

```bash
cd frontend

npm install

npm start
```

### 5. Open the Application

```text
http://localhost:3000
```

Ensure the frontend API configuration matches the running backend endpoint.

---

## 📁 Project Structure

```text
TubeGrow/
│
├── .github/
│   └── workflows/
│
├── frontend/
│   └── index.html
│
├── backend/
│
├── .gitignore
├── docker-compose.yml
├── DEPLOYMENT.md
└── README.md
```

---

## 🔄 How It Works

1. Enter a valid YouTube video URL.
2. The frontend sends a request to the backend.
3. The backend retrieves available video data using the YouTube Data API.
4. Video statistics are displayed on the dashboard.
5. Audience comments are analyzed.
6. Sentiment percentages and keywords are generated.
7. Creators can search and filter audience feedback.

---

## 🔐 API Security

- YouTube API keys are stored server-side.
- Sensitive configuration is managed using environment variables.
- API requests are handled through the backend.
- User input is validated before processing.
- Audience comments are rendered as text.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

```bash
git checkout -b feature/new-feature
```

Make your improvements and submit a pull request.

---

## 👨‍💻 Developer

**Prakash Alagundagi**

- GitHub: [prakashalagundagi](https://github.com/prakashalagundagi)
- Portfolio: [Visit Portfolio](https://prakashalagundagi.github.io/My-Website-/)

---

## 📄 License

MIT License

---

<div align="center">

### ⭐ Star this repository if you find TubeGrow useful!

**Build. Analyze. Grow.**

Made with ❤️ for YouTube Creators.

</div>
