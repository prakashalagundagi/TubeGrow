<div align="center">

# 🚀 TubeGrow

### YouTube Creator Growth & Analytics Platform

**Build Better Content. Understand Your Audience. Grow Smarter.**

![Version](https://img.shields.io/badge/Version-2.0-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![YouTube API](https://img.shields.io/badge/YouTube-Data_API-red)
![License](https://img.shields.io/badge/License-MIT-purple)

</div>

---

## 📖 About TubeGrow

TubeGrow is a creator-focused web application designed to help
YouTube creators understand video performance, analyze audience
feedback, discover frequently mentioned keywords and make
data-driven content decisions.

---

## ✨ Core Features

| Feature | Description |
|---------|-------------|
| 🎯 SEO Generator | Content optimization tools |
| 📊 Video Analytics | Analyze video performance metrics |
| 💬 Sentiment Analysis | Understand audience feedback |
| 📈 Audience Score | Measure overall comment sentiment |
| 🔑 Keyword Analysis | Discover frequently mentioned words |
| 🔍 Comment Search | Search and filter audience comments |
| 🌙 Dark Mode | Personalized dashboard appearance |
| 📱 Responsive Design | Desktop and mobile compatibility |

---

## 🎨 Modern Creator Dashboard

- Premium light-theme interface
- Dark mode with persistent preferences
- Responsive sidebar navigation
- Video thumbnail preview
- Channel and video information
- YouTube URL validation
- Animated analytics progress bars
- Interactive sentiment filters
- Real-time comment search
- Loading animations
- Toast notifications
- Responsive layouts
- Improved error handling

---

## 📊 Video Performance Analytics

| Metric | Description |
|--------|-------------|
| Total Views | Number of video views |
| Total Likes | Number of video likes |
| Total Comments | Number of video comments |
| Engagement Rate | Likes and comments relative to views |
| Audience Score | Overall sentiment of sampled comments |

### Engagement Rate Formula

```text
Engagement Rate = ((Likes + Comments) / Views) × 100
```

---

## 🧠 Advanced Sentiment Analysis V2.0

TubeGrow uses lightweight, rule-based natural language
processing techniques to classify audience comments.

### Sentiment Analysis Capabilities

- Expanded positive and negative vocabulary
- Text normalization
- Context-aware negation detection
- Sentiment intensity detection
- Emoji-based sentiment analysis
- Positive, negative and neutral classification
- Audience sentiment percentages
- Overall audience sentiment score
- Audience mood classification

### Classification Examples

| Comment | Sentiment |
|---------|-----------|
| Amazing video! 🔥 | 🟢 Positive |
| Really helpful content | 🟢 Positive |
| This is not good | 🔴 Negative |
| Very boring video | 🔴 Negative |
| Uploaded yesterday | ⚪ Neutral |
| Not bad at all | 🟢 Positive |

### Audience Score Formula

```text
Audience Score =
((Positive + Neutral × 0.5) / Total Comments) × 100
```

### Audience Mood Classification

| Score | Audience Mood |
|-------|---------------|
| 80–100 | Excellent |
| 60–79 | Positive |
| 40–59 | Mixed |
| 20–39 | Negative |
| 0–19 | Very Negative |

---

## 🔑 Keyword Intelligence

TubeGrow extracts frequently mentioned keywords from
sampled audience comments.

### Keyword Processing

1. Normalize comment text.
2. Convert text to lowercase.
3. Extract individual words.
4. Remove common stop words.
5. Calculate keyword frequencies.
6. Sort keywords by frequency.
7. Display frequently mentioned keywords.

These insights can help creators identify audience interests,
common feedback and potential content ideas.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[YouTube Creator] --> B[TubeGrow Frontend]
    B --> C[Backend API]
    C --> D[YouTube Data API V3]
    D --> C
    C --> B
    B --> E[Video Analytics]
    B --> F[Sentiment Analysis]
    B --> G[Keyword Analysis]
    E --> H[Creator Dashboard]
    F --> H
    G --> H
```

---

## 🔄 Application Workflow

```mermaid
flowchart LR
    A[Enter Video URL] --> B[Validate URL]
    B --> C[Fetch Video Data]
    C --> D[Process Comments]
    D --> E[Generate Analytics]
    E --> F[Display Dashboard]
```

---

## 🛠️ Technology Stack

### Frontend

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

- HTML5
- CSS3
- Vanilla JavaScript
- CSS Grid and Flexbox
- Google Fonts
- Responsive Web Design

### Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

- Node.js
- REST API
- Server-side API Proxy
- Environment Variables

### External Services

- YouTube Data API V3

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm
- Docker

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

## ⚙️ Installation and Setup

### Prerequisites

- Node.js v16 or above
- npm
- Git
- YouTube Data API Key

### Step 1: Clone Repository

```bash
git clone https://github.com/prakashalagundagi/TubeGrow.git

cd TubeGrow
```

### Step 2: Configure Environment Variables

Create or update `backend/.env`.

```env
YOUTUBE_API_KEY=your_youtube_api_key
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Step 3: Start Backend

```bash
cd backend
npm install
npm start
```

### Step 4: Start Frontend

Open another terminal from the project root.

```bash
cd frontend
npm install
npm start
```

### Step 5: Open Application

```text
http://localhost:3000
```

Ensure the frontend API endpoint matches the running backend.

---

## 🔐 Security and Privacy

TubeGrow follows basic secure development practices:

- Server-side API key management
- Environment-based configuration
- No YouTube API keys exposed in frontend code
- YouTube URL validation
- Safe rendering of audience comments
- Backend request error handling
- Sensitive environment files excluded from version control

Never commit your `.env` file or private API credentials.

---

## ⚡ Performance and Optimization

- Lightweight frontend architecture
- Efficient keyword frequency calculation
- Set-based sentiment word lookup
- Responsive CSS layouts
- Dependency-free sentiment processing
- Efficient DOM updates
- No additional paid AI API required for sentiment analysis

---

## ⚠️ Current Limitations

- Sentiment analysis is primarily English-focused.
- Sarcasm and complex emotional expressions may be misclassified.
- Keyword results depend on the available comment sample.
- YouTube API quotas may limit requests.
- Some video statistics may be unavailable.
- Audience scores represent sampled comments, not every viewer.
- Keyword frequency does not represent platform-wide trends.

---

## 🗺️ Development Roadmap

### Version 2.0 — Analytics Upgrade

- [x] Modern dashboard design
- [x] Dark and light mode
- [x] Video performance cards
- [x] Advanced sentiment detection
- [x] Emoji sentiment analysis
- [x] Audience sentiment score
- [x] Comment search and filtering
- [x] Keyword frequency analysis
- [x] Responsive frontend layout

### Version 3.0 — Planned AI Features

- [ ] AI-powered SEO recommendations
- [ ] Multilingual sentiment analysis
- [ ] AI content idea generator
- [ ] Competitor channel analysis
- [ ] YouTube trending topic discovery
- [ ] AI thumbnail recommendations
- [ ] Smart hashtag generator
- [ ] Personalized creator recommendations

### Version 4.0 — Planned Creator Workspace

- [ ] User authentication
- [ ] Personal analytics history
- [ ] Saved video reports
- [ ] PDF and CSV report export
- [ ] Channel performance tracking
- [ ] Scheduled analytics reports
- [ ] Creator productivity tools
- [ ] Premium subscription system

---

## 📦 Version History

| Version | Description |
|---------|-------------|
| v1.0 | Initial creator growth platform |
| v1.1 | Server-side YouTube API integration |
| v2.0 | Redesigned dashboard and advanced sentiment analytics |
| v3.0 | Planned AI-powered creator intelligence |
| v4.0 | Planned personalized creator workspace |

---

## 🤝 Contributing

Contributions, feature suggestions and bug reports are welcome.

```bash
# Create a new feature branch
git checkout -b feature/new-feature

# Stage changes
git add .

# Commit changes
git commit -m "feat: add new feature"

# Push feature branch
git push origin feature/new-feature
```

Submit a pull request after testing your changes.

---

## 🐛 Report Issues

Found a bug or have a feature suggestion?

[Create an Issue](https://github.com/prakashalagundagi/TubeGrow/issues)

---

## 👨‍💻 Developer

### Prakash Alagundagi

Computer Science and Engineering Student | Developer

[![GitHub](https://img.shields.io/badge/GitHub-Profile-black?style=for-the-badge&logo=github)](https://github.com/prakashalagundagi)

[![Portfolio](https://img.shields.io/badge/Portfolio-Visit_Website-blue?style=for-the-badge)](https://prakashalagundagi.github.io/My-Website-/)

---

## 📄 License

This project is distributed under the MIT License.

---

<div align="center">

## ⭐ Support TubeGrow

If you find this project useful, consider giving the repository a star.

![Stars](https://img.shields.io/github/stars/prakashalagundagi/TubeGrow?style=social)
![Forks](https://img.shields.io/github/forks/prakashalagundagi/TubeGrow?style=social)

### Build. Analyze. Grow.

**Made with ❤️ for YouTube Creators**

Copyright © 2026 TubeGrow

</div>
