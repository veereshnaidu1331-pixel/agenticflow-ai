# 🚀 Deployment Guide: Render (Backend) + Vercel (Frontend)

This guide walks you step-by-step through deploying the **Agentflow_AI** platform into production using:
- **Render** for the Express & Socket.IO Backend Server.
- **Vercel** for the Next.js Frontend Web Application.
- **MongoDB Atlas** for persistent cloud database storage.

---

## 📋 Pre-Deployment Checklist

- [x] `.gitignore` configured to keep `.env` and `node_modules` secure.
- [x] MongoDB Atlas URI ready (`mongodb+srv://...`).
- [ ] Code pushed to a GitHub repository.

---

## 🐙 Step 1: Push Code to GitHub

Open your terminal in the root `Projects/` folder:

```bash
# 1. Initialize Git repository (if not already initialized)
git init

# 2. Add files and make initial commit
git add .
git commit -m "feat: complete Agentflow_AI platform for production deployment"

# 3. Create a new repository on GitHub (e.g. agentflow-ai), then link & push:
git remote add origin https://github.com/<your-github-username>/<your-repo-name>.git
git branch -M main
git push -u origin main
```

> [!IMPORTANT]
> Your `.env` file is excluded by `.gitignore` and will **not** be pushed to GitHub. This keeps your MongoDB credentials and secret keys completely private.

---

## ⚙️ Step 2: Deploy Backend to Render

1. Go to [render.com](https://render.com/) and sign in with your GitHub account.
2. Click the blue **"New +"** button in the top right and select **"Web Service"**.
3. Choose **"Build and deploy from a Git repository"** and select your GitHub repository.
4. Configure the service settings:
   - **Name**: `agentflow-backend` *(or your preferred name)*
   - **Region**: Choose the closest region to you (e.g., *Frankfurt*, *Oregon*, *Singapore*)
   - **Root Directory**: `server` 👈 *(CRITICAL: Must be set to `server`)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/index.js`
   - **Instance Type**: `Free`

5. Scroll down to **"Environment Variables"** and click **"Add Environment Variable"** for each of the following:

   | Key | Value | Description |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Enables production mode & optimized logging |
   | `MONGODB_URI` | `mongodb+srv://veereshnaidu1331_db_user:fMML3rOs91ExoM0r@agenticai.imlfvxy.mongodb.net/agentflow?appName=AgenticAI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | `agentflow_prod_jwt_secret_99881122334455667788_secure` | Secure random key for session tokens (32+ chars) |
   | `JWT_EXPIRES_IN` | `7d` | Session expiration duration |
   | `CREDENTIAL_ENCRYPTION_KEY` | `agentflow_32_byte_aes_gcm_prod_key_12345` | 32-byte key for AES-256-GCM OAuth token encryption |
   | `CLIENT_URL` | `https://your-frontend.vercel.app` *(update after Step 3)* | Allowed frontend CORS origin |
   | `GEMINI_API_KEY` | *(Optional - leave blank or add your Gemini key)* | Real LLM prompt synthesis |
   | `OPENROUTER_API_KEY`| *(Optional - leave blank or add your OpenRouter key)*| Real LLM prompt synthesis |

6. Click **"Create Web Service"**.
7. Wait 1–2 minutes for Render to build and deploy. Once finished, copy your Render backend URL (e.g. `https://agentflow-backend.onrender.com`).

---

## 🌐 Step 3: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com/) and sign in with GitHub.
2. Click **"Add New..."** > **"Project"**.
3. Find your GitHub repository and click **"Import"**.
4. In the configuration window:
   - **Project Name**: `agentflow-frontend` *(or your preferred name)*
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click **"Edit"** and select `client` 👈 *(CRITICAL: Set to `client`)*
   - **Build Command**: `npm run build` *(default)*
   - **Output Directory**: Next.js default (`.next`)

5. Expand the **"Environment Variables"** section and add the two following variables (use your **Render backend URL** from Step 2):

   | Key | Value |
   | :--- | :--- |
   | `NEXT_PUBLIC_API_URL` | `https://agentflow-backend.onrender.com` *(your Render URL)* |
   | `NEXT_PUBLIC_WS_URL` | `https://agentflow-backend.onrender.com` *(your Render URL)* |

   > [!NOTE]
   > Do **NOT** include a trailing slash `/` at the end of the URL.

6. Click **"Deploy"**.
7. Vercel will build and deploy your Next.js application in ~30 seconds and provide your live URL (e.g., `https://agentflow-frontend.vercel.app`).

---

## 🔄 Step 4: Finalize CORS Connection

1. Go back to your [Render Dashboard](https://dashboard.render.com/).
2. Select your `agentflow-backend` Web Service.
3. Click **"Environment"** in the left menu.
4. Update the `CLIENT_URL` variable to your actual Vercel deployment URL (e.g., `https://agentflow-frontend.vercel.app`).
5. Click **"Save Changes"** (Render will automatically redeploy with the updated CORS rule).

---

## ✅ Step 5: Verify Live Deployment

1. Open your live Vercel frontend URL: `https://agentflow-frontend.vercel.app`.
2. Click **"Operator Login"**.
3. Sign in with the seeded administrator credentials:
   - **Email**: `demo@agentflow.ai`
   - **Password**: `Operator123!`
4. Go to **AI Builder** (`/workflows/builder`), type an instruction or click a template, and click **"Generate Graph"**.
5. Click **"Run Workflow"** to observe real-time 5-Agent WebSocket streaming on your live production deployment!

---

## 🛠️ Summary of URLs & Ports

| Component | Host Platform | Production URL Pattern | Root Directory |
| :--- | :--- | :--- | :--- |
| **Backend API + Socket.IO** | Render | `https://<service-name>.onrender.com` | `server` |
| **Frontend Web Console** | Vercel | `https://<project-name>.vercel.app` | `client` |
| **Database** | MongoDB Atlas | `mongodb+srv://...` | Cloud Managed |
