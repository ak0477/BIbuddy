# Deployment Guide

Deploy BIbuddy for free using these hosting options.

## Option 1: Railway (Recommended)

Railway is the easiest option — it handles both frontend and backend.

### One-Click Deploy

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/amaanalikhan5/BIbuddy)

### Manual Deploy

1. Create a [Railway](https://railway.app) account
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your forked BIbuddy repo

**For the backend service:**
- Root directory: `/backend`
- Add environment variables (see below)

**For the frontend service:**
- Root directory: `/frontend`
- Add build variable: `VITE_API_URL=https://your-backend.railway.app`
- Add build variable: `VITE_AZURE_CLIENT_ID=your-azure-spa-client-id`

### Environment Variables for Railway

Add these to your backend service:

```
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend.railway.app
DEEPSEEK_API_KEY=sk-your-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

Railway automatically assigns domains like `bibuddy-backend-production.up.railway.app`.

**Cost:** Free tier includes 500 hours/month — plenty for personal use.

---

## Option 2: Vercel (Frontend) + Render (Backend)

Split hosting for better free tier usage.

### Frontend → Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Deploy:
   ```bash
   cd frontend
   vercel --prod
   ```
3. Add environment variable in Vercel dashboard:
   - `VITE_API_URL=https://your-backend.onrender.com`

**Cost:** Free for personal projects.

### Backend → Render

1. Create a [Render](https://render.com) account
2. Click **New** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
5. Add environment variables (same as Railway)

**Cost:** Free tier spins down after 15 min of inactivity (cold starts take ~30s).

---

## Option 3: Fly.io

Good for more control and global deployment.

### Backend

```bash
cd backend

# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch
fly launch

# Set secrets
fly secrets set DEEPSEEK_API_KEY=sk-your-key
fly secrets set AZURE_TENANT_ID=your-tenant-id
# ... etc
```

### Frontend

Deploy frontend to Vercel/Netlify (they're better for static sites).

**Cost:** Free tier includes 3 shared VMs.

---

## Option 4: Self-Host with Docker

For complete control or private deployment.

### Using Docker Compose

```bash
# Clone the repo
git clone https://github.com/amaanalikhan5/BIbuddy.git
cd BIbuddy

# Create .env file
cp backend/.env.example backend/.env
# Edit with your values

# Build and run
docker-compose up -d
```

### On a VPS (DigitalOcean, Linode, etc.)

1. Create a $5/month droplet (1GB RAM is enough)
2. Install Docker:
   ```bash
   curl -fsSL https://get.docker.com | sh
   ```
3. Clone and run as above

### With a Reverse Proxy (for HTTPS)

Use Caddy for automatic HTTPS:

```bash
# Install Caddy
sudo apt install caddy

# Edit /etc/caddy/Caddyfile
sudo nano /etc/caddy/Caddyfile
```

```
bibuddy.yourdomain.com {
    reverse_proxy localhost:5173
}

api.bibuddy.yourdomain.com {
    reverse_proxy localhost:3001
}
```

```bash
sudo systemctl restart caddy
```

---

## Post-Deployment Checklist

- [ ] Update `FRONTEND_URL` in backend to your actual frontend URL
- [ ] Update Azure AD redirect URIs if needed
- [ ] Test the full flow: load report → click visual → get insights
- [ ] Set up monitoring (Railway/Render have built-in logs)

## Custom Domain

All platforms above support custom domains:

1. Add your domain in the platform's dashboard
2. Update DNS to point to the platform
3. Update environment variables with new URLs
4. Update Azure AD redirect URIs

---

## Estimated Costs

| Platform | Monthly Cost | Notes |
|----------|--------------|-------|
| Railway | $0-5 | Free 500 hrs/month |
| Vercel + Render | $0 | Render has cold starts |
| Fly.io | $0-5 | Free 3 shared VMs |
| Self-hosted VPS | $5-10 | Full control |
| DeepSeek API | $0-2 | Very affordable |

**Total for hobby use: $0/month**
