# BIbuddy

**AI-powered business intelligence for Power BI.** Point at any chart, get instant analysis.

Author: [Amaan Ali Khan](https://github.com/ak0477)

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Deploy](https://img.shields.io/badge/deploy-Railway-blueviolet)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

---

## What is this?

BIbuddy connects to your Power BI reports and uses AI to explain what your data actually means. No more staring at dashboards wondering "so what?" — click a chart and get plain-English insights in seconds.

**Built with:** React, Node.js, DeepSeek AI, Power BI REST API

**Cost to run:** $0 (uses free tiers everywhere)

---

## Demo

https://github.com/user-attachments/assets/demo-placeholder

*Click any visualization → AI explains trends, anomalies, and recommended actions*

---

## Quick Start

### Prerequisites

- Node.js 18+
- A Power BI account (free tier works)
- DeepSeek API key ([get one free](https://platform.deepseek.com))
- Azure AD app registration (for Microsoft sign-in)

### 1. Clone and install

```bash
git clone https://github.com/ak0477/bibuddy.git
cd bibuddy

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# backend/.env
cp backend/.env.example backend/.env
# Fill in your API keys (see docs/SETUP.md for details)
```

```bash
# frontend/.env
cp frontend/.env.example frontend/.env
# Fill in your Azure app client ID (see docs/SETUP.md for details)
```

### 3. Run locally

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## How It Works

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Power BI   │────▶│   BIbuddy    │────▶│  DeepSeek   │
│   Report    │     │   Backend    │     │     AI      │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                    │
       │    embed + auth   │   chart data +     │
       │◀──────────────────│   context          │
       │                   │◀───────────────────│
       │                   │   structured       │
       │                   │   insights         │
       └───────────────────┴────────────────────┘
```

1. **Sign in**: Users sign in with Microsoft to access Power BI
2. **Connect**: Paste a Power BI report link to load it in BIbuddy
3. **Select**: Click any chart or visual
4. **Extract**: We export the visual’s underlying data via the Power BI JS SDK
5. **Analyze**: DeepSeek interprets the data with business context
6. **Display**: Clean, actionable insights appear in the sidebar

---

## Features

- **One-click insights** — Select any Power BI visual, get instant analysis
- **Domain awareness** — Tell it you're in finance, sales, or ops — it adapts
- **Streaming responses** — See insights as they're generated
- **Conversation mode** — Ask follow-up questions about your data
- **Export insights** — Copy or download analysis as markdown
- **Dark mode** — Because obviously

---

## Deploy (Free)

### Option A: Railway (Recommended)

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/ak0477/bibuddy)

1. Click the button above
2. Add your environment variables
3. Done — Railway handles the rest

### Option B: Vercel + Render

**Frontend → Vercel (free)**
```bash
cd frontend
npx vercel --prod
```

**Backend → Render (free)**
1. Connect your GitHub repo to [render.com](https://render.com)
2. Select the `/backend` directory
3. Add environment variables
4. Deploy

### Option C: Self-host with Docker

```bash
docker-compose up -d
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed instructions.

---

## Project Structure

```
bibuddy/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── server.ts       # Express entry point
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API endpoints
│   │   ├── prompts/        # AI system prompts
│   │   └── middleware/     # Auth, error handling
│   └── package.json
│
├── frontend/               # React SPA
│   ├── src/
│   │   ├── App.tsx        # Main app component
│   │   ├── components/    # UI components
│   │   ├── hooks/         # Custom React hooks
│   │   └── services/      # API client
│   └── package.json
│
├── docs/                   # Documentation
└── docker-compose.yml      # Local development
```

---

## Configuration

### Required Environment Variables

| Variable | Description | Where to get it |
|----------|-------------|-----------------|
| `DEEPSEEK_API_KEY` | DeepSeek API key | [platform.deepseek.com](https://platform.deepseek.com) |
| `VITE_AZURE_CLIENT_ID` | Azure app registration (SPA) client ID | Azure Portal → App Registrations |

See [docs/SETUP.md](docs/SETUP.md) for the full setup guide.

---

## Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | React 18, TypeScript | Fast, type-safe |
| Backend | Node.js, Express, TypeScript | Simple, well-supported, same language as frontend |
| AI | DeepSeek API | Excellent reasoning, affordable, fast |
| Auth | Azure AD (MSAL) | Required for Power BI integration |
| Hosting | Railway / Vercel / Render | Free tiers, zero config |

---

## Contributing

Contributions are welcome! Here's how:

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/cool-thing`)
3. Make your changes
4. Run tests (`npm test`)
5. Open a PR

Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

### Ideas for contributions

- [ ] Support for more AI providers (OpenAI, Claude, Ollama)
- [ ] Save and share insight reports
- [ ] Slack/Teams integration
- [ ] Custom prompt templates
- [ ] More Power BI visual types

---

## FAQ

**Is this free to use?**
Yes. MIT licensed, deploy on free tiers, DeepSeek has a generous free tier.

**Does it work with Power BI Free?**
Yes, but you'll need Pro or Premium for some embedding features. See [docs/POWERBI.md](docs/POWERBI.md).

**Can I use a different AI?**
Not yet, but it's on the roadmap. The prompts are model-agnostic.

**Is my data sent to DeepSeek?**
Yes, the chart data is sent to generate insights. Don't use this with sensitive data unless you're comfortable with that. Self-hosting with Ollama is planned.

---

## License

MIT — do whatever you want with it.

---

## Acknowledgments

- [DeepSeek](https://deepseek.com) for the AI API
- [Power BI](https://powerbi.microsoft.com) for the visualization platform
- The open source community for the excellent libraries

---

**[Amaan Ali Khan](https://github.com/ak0477)** · [Issues](https://github.com/ak0477/bibuddy/issues)
