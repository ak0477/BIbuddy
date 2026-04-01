# Setup Guide

This guide walks you through setting up BIbuddy from scratch.

## Prerequisites

- **Node.js 18+** — [Download](https://nodejs.org/)
- **Power BI account** — Free tier works for testing
- **Azure account** — For Azure AD app registration
- **DeepSeek API key** — [Get one free](https://platform.deepseek.com)

## Step 1: Clone the Repository

```bash
git clone https://github.com/ak0477/BIbuddy.git
cd BIbuddy
```

## Step 2: Get a DeepSeek API Key

1. Go to [platform.deepseek.com](https://platform.deepseek.com)
2. Sign up for a free account
3. Navigate to API Keys
4. Create a new key and copy it

DeepSeek offers a generous free tier — more than enough for testing.

## Step 3: Set Up Azure AD App Registration

This is the trickiest part. BIbuddy uses Microsoft sign-in so each user can load Power BI reports they already have access to.

### 3.1 Create the App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **New registration**
4. Fill in:
   - **Name:** `BIbuddy`
   - **Supported account types:** Single tenant (or multi-tenant if you want “any org can use it”)
   - **Redirect URI:** **Single-page application (SPA)** → `http://localhost:5173`
5. Click **Register**

**Why SPA, not “Web”?** BIbuddy uses MSAL in the browser (authorization code + PKCE). That flow requires a **SPA** redirect URI in Azure. **HTTPS is not required for localhost:** `http://localhost:5173` is valid for SPA. If you only added a **Web** redirect, sign-in will fail or behave incorrectly—add a **SPA** platform under **Authentication** with the same URL (you can remove the Web redirect for local dev if you don’t need it).

### 3.2 Note Your IDs

After creation, you'll see:
- **Application (client) ID** — This is your `VITE_AZURE_CLIENT_ID` (frontend)

### 3.4 Add API Permissions

1. Go to **API permissions**
2. Click **Add a permission**
3. Select **Power BI Service**
4. Choose **Delegated permissions** and add:
   - `Report.Read.All`
   - `Dataset.Read.All`
   - `Workspace.Read.All`
5. Click **Add a permission** again
6. Click **Grant admin consent** if your organization requires it

## Step 4: Configure Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your values:

```env
# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# DeepSeek AI
DEEPSEEK_API_KEY=sk-your-key-here
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

Now configure the frontend:

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001
VITE_AZURE_CLIENT_ID=your-client-id
```

## Step 5: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## Step 6: Run Locally

Open two terminal windows:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Step 7: Test It Out

1. Click **Sign in**
2. Paste a Power BI report link (from `app.powerbi.com`)
3. Click **Connect**
4. Click on any visualization
5. Watch the AI generate insights!

## Troubleshooting

### "Failed to fetch reports"

This guide no longer uses the backend “list workspace reports” flow. If you see this error, you may be running an older build or hitting a leftover endpoint.

### "Failed to get embed token"

With Microsoft sign-in, embedding uses the signed-in user’s access. If the report fails to load:
- Confirm you can open the report in Power BI in the same browser/account
- Confirm your Azure app has the delegated Power BI permissions
- Check your tenant’s policies (some orgs block third-party app consent)

### "Failed to generate insights"

- Verify your DeepSeek API key
- Check if you've hit rate limits
- Look at the backend logs for details

### CORS errors

- Make sure `FRONTEND_URL` in `.env` matches your frontend URL
- Restart the backend after changing environment variables

## Next Steps

- [Deploy to production](./DEPLOYMENT.md)
- [Configure Power BI settings](./POWERBI.md)
- [Customize the AI prompts](./PROMPTS.md)
