# BIbuddy

React + Node app that embeds Power BI reports (Microsoft sign-in), exports chart data from the Power BI JS SDK, and streams natural-language insights from the DeepSeek API.

**Author:** [Amaan Ali Khan](https://github.com/ak0477) · [Repository](https://github.com/ak0477/BIbuddy) · MIT License

## Stack

- **Frontend:** React 18, TypeScript, Vite, Zustand, TanStack Query, MSAL (`@azure/msal-browser`), Power BI JS SDK  
- **Backend:** Express, TypeScript, Zod, OpenAI-compatible client (DeepSeek)

## Prerequisites

- Node.js 18+
- [DeepSeek](https://platform.deepseek.com) API key (backend)
- Azure AD app registration as a **single-page application** with a Power BI delegated scope; see [docs/SETUP.md](docs/SETUP.md)

## Local setup

```bash
git clone https://github.com/ak0477/BIbuddy.git
cd BIbuddy

cd backend && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
```

Edit **`backend/.env`**: set `DEEPSEEK_API_KEY` (and optional `FRONTEND_URL` if not using `http://localhost:5173`).

Edit **`frontend/.env`**: set `VITE_AZURE_CLIENT_ID` and, if needed, `VITE_AZURE_AUTHORITY` (see [docs/SETUP.md](docs/SETUP.md)).

## Run

```bash
# terminal 1
cd backend && npm run dev

# terminal 2
cd frontend && npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Sign in with Microsoft, paste a Power BI report URL from `app.powerbi.com`, then click a visual to generate insights.

## Docs

| Topic | File |
|--------|------|
| Azure AD, MSAL, Power BI permissions | [docs/SETUP.md](docs/SETUP.md) |
| Power BI behavior and limits | [docs/POWERBI.md](docs/POWERBI.md) |
| Deploy / hosting | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| AI prompts | [docs/PROMPTS.md](docs/PROMPTS.md) |

## Scripts

| Location | Command | Purpose |
|----------|---------|---------|
| `backend/` | `npm run dev` | Dev server |
| `backend/` | `npm run build` / `npm start` | Production build / run |
| `backend/` | `npm test` | Vitest (includes `/health` smoke test) |
| `frontend/` | `npm run dev` | Vite dev |
| `frontend/` | `npm run build` | Production build |

CI runs on push/PR via GitHub Actions (`.github/workflows/ci.yml`).

Contributing: see [CONTRIBUTING.md](CONTRIBUTING.md).
