# ⚡ Agentflow_AI — Agentic AI Operations Automation Platform

**Agentflow_AI** is an enterprise-grade AI Operations Automation platform that translates natural language requests into executable, visual workflow graphs and orchestrates them across a cooperative chain of 5 specialized AI agents (Planner, Execution, Validation, Recovery, Monitoring) with live WebSocket streaming, third-party OAuth integrations, and automatic fallback capabilities.

---

## 🌟 Key Features

- 🧠 **Natural Language to Visual Workflow**: Multi-tiered AI generator powered by OpenRouter, Google Gemini, and a smart deterministic rule-based compiler that works even with 0 API keys.
- 🎨 **React Flow Canvas Editor**: Drag-and-drop node palette, custom status-reactive nodes, animated connection edges, and dynamic step configuration panel.
- 🤖 **5-Agent Autonomous Orchestration Mesh**:
  - **Planner Agent**: Performs topological DAG sorting and emits plan confidence metrics.
  - **Execution Agent**: Dispatches actions to integrations and AI models with runtime payload interpolation.
  - **Validation Agent**: Guarantees contract compliance and data integrity at each step.
  - **Recovery Agent**: Classifies faults (`MISSING_FIELDS`, `API_FAILURE`, `AUTH_EXPIRED`, `RATE_LIMIT`, `TRANSIENT`) and applies exponential retry backoff.
  - **Monitoring Agent**: Emits real-time telemetry and WebSocket audit events.
- 🔗 **Encrypted Third-Party Integrations**: Gmail, Slack, Discord, and Google Sheets connectors with AES-256-GCM token encryption at rest and seamless local simulation mode.
- 🌗 **Light & Dark Dynamic Theming**: Instant theme switching with persistent local storage, custom CSS variables, and seamless high-contrast styling for daylight and dark operator environments.
- 📡 **Real-Time Live Event Streaming**: Socket.IO event room streaming directly to the browser with pause, resume, and cancellation controls.
- 🚀 **Zero-Configuration In-Memory Fallbacks**: Runs instantly out-of-the-box without requiring local MongoDB or Redis installations.
- 🌐 **Production Deployment Guide**: Step-by-step instructions for deploying the backend to Render and frontend to Vercel in [deploy.md](file:///c:/Users/Veeresh%20Boya/OneDrive/Downloads/Projects/deploy.md).

---

## 🏗️ Architecture & Technology Stack

```
Projects/
├── client/                     # Next.js (Pages Router) Frontend
│   ├── src/
│   │   ├── components/         # AppShell, MetricGrid, NodePalette, WorkflowCanvas, ProtectedRoute
│   │   ├── pages/              # Landing, Dashboard, Workflows, Builder, Executions, Integrations, Settings
│   │   ├── store/              # Zustand Auth and Workflow Canvas State Stores
│   │   ├── services/           # Axios API Client & Socket.IO Client
│   │   └── styles/             # Tailwind CSS & Custom Flow Theme
├── server/                     # Express & Node.js Backend Server
│   ├── src/
│   │   ├── agents/             # Pure 5-Agent Chain (Planner, Execution, Validation, Recovery, Monitoring)
│   │   ├── config/             # Environment, Database (Mongo/In-Memory), Socket.IO
│   │   ├── controllers/        # Thin HTTP request parsers
│   │   ├── integrations/       # BaseIntegration, Gmail, Slack, Discord, Google Sheets
│   │   ├── middleware/         # JWT Auth, Validation, Rate Limiter, Error Handling
│   │   ├── models/             # Mongoose & In-Memory Document Store
│   │   ├── queues/             # BullMQ on Redis (with In-Memory Task Runner Fallback)
│   │   ├── routes/             # Express API Routes
│   │   ├── services/           # Business Logic Ownership
│   │   └── utils/              # AES-256-GCM Credential Encryption
│   └── test/                   # Automated System & Agent Pipeline Tests
├── .env.example                # Unified Environment Variables Reference
├── spec.md                     # Platform Specification Sheet
└── README.md                   # Complete Documentation & Local Run Guide
```

---

## 📋 Prerequisites

- **Node.js**: `v18.0.0` or higher (tested and verified on `v24+`)
- **npm**: `v9.0.0` or higher
- **MongoDB** *(Optional)*: If omitted, the server automatically uses the high-performance In-Memory document store.
- **Redis** *(Optional)*: If omitted, the server automatically uses the In-Memory background queue.

---

## 🚀 Quick Start Guide (Step-by-Step)

Follow these simple steps to get the platform up and running on your machine:

---

### 📍 Step 1: Install Dependencies
Open your terminal in the root `Projects/` folder and run:

```bash
npm install
```
*(This automatically installs all root, backend, and frontend packages at once.)*

---

### 📍 Step 2: Create Your `.env` Configuration File
Copy the provided `.env.example` template into a new `.env` file:

```bash
cp .env.example .env
```
*(You do not need to change anything inside `.env` to run locally — all services have built-in zero-config fallbacks!)*

---

### 📍 Step 3: Start the Application (1 Command)
Run the following command to start both the Backend and Frontend concurrently:

```bash
npm run dev
```

You will see output indicating both servers are live:
- 🌐 **Frontend Web App**: [`http://localhost:3000`](http://localhost:3000)
- ⚙️ **Backend API Server**: [`http://localhost:4000`](http://localhost:4000)

---

### 📍 Step 4: Open in Browser & Log In
1. Open [`http://localhost:3000`](http://localhost:3000) in your web browser.
2. Click **"Operator Login"** or go directly to [`http://localhost:3000/login`](http://localhost:3000/login).
3. Click the **"Auto Fill"** button (or manually type the demo credentials):
   - **Email**: `demo@agentflow.ai`
   - **Password**: `Operator123!`
4. Click **"Sign In to Console"**.

---

### 📍 Step 5: Generate & Run Your First AI Workflow
1. In the sidebar, click **"AI Builder"** (or visit [`http://localhost:3000/workflows/builder`](http://localhost:3000/workflows/builder)).
2. Under **"Example Templates"**, click any preset (e.g., *"Customer Email Sentiment & Slack Escalation"*).
3. Click **"Generate Visual Workflow"**.
   - Watch the AI synthesize a visual node graph on the React Flow canvas.
4. Click the blue **"Run Workflow"** button in the top-right corner.
5. You will be redirected to the **Live Execution Inspector** where you can watch the **5 AI Agents (Planner, Execution, Validation, Recovery, Monitoring)** stream their execution live in real time over WebSockets!

---

## 💻 Available Monorepo Commands

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | **Starts full platform** — Backend (`:4000`) and Frontend (`:3000`) concurrently. |
| `npm run dev:server` | Starts only the Backend Express server. |
| `npm run dev:client` | Starts only the Frontend Next.js development server. |
| `npm run build` | Builds an optimized production bundle for the Frontend. |
| `npm test` | Runs the automated 7-suite test runner to verify agents, security, and orchestrator. |

## ⚙️ Environment Configuration Guide

When you create your `.env` file (`cp .env.example .env`), here is what you need to know about what to change based on your setup:

### 1. Minimal Local Setup (Zero Changes Required)
If you just want to run the platform locally, **you do NOT need to change anything in `.env`**.
- MongoDB will automatically fall back to the built-in In-Memory data store.
- Redis/BullMQ will automatically fall back to the built-in In-Memory queue runner.
- The AI prompt generator will use the built-in deterministic rule compiler.
- Third-party integrations will execute in local simulation mode.

---

### 2. What Variables You Might Want to Change

| Variable Category | Variables | When / Why to Change |
| :--- | :--- | :--- |
| **🧠 Real AI LLM Models** *(Optional)* | `GEMINI_API_KEY`<br>`OPENROUTER_API_KEY` | Add your API key from [Google AI Studio](https://aistudio.google.com/) or [OpenRouter](https://openrouter.ai/) if you want LLM-powered natural language graph generation instead of the deterministic rule engine. |
| **🗄️ External Databases** *(Optional)* | `MONGODB_URI`<br>`REDIS_URL` | Set your MongoDB connection string (e.g. `mongodb://localhost:27017/agentflow`) or Redis URL (e.g. `redis://localhost:6379`) if you want database persistence across server restarts. Leave blank for instant In-Memory storage. |
| **🔗 Third-Party OAuth** *(Optional)* | `GOOGLE_CLIENT_ID`<br>`GOOGLE_CLIENT_SECRET`<br>`SLACK_CLIENT_ID`<br>`SLACK_CLIENT_SECRET`<br>`DISCORD_CLIENT_ID`<br>`DISCORD_CLIENT_SECRET` | Set if you want to connect real live OAuth accounts for Gmail, Google Sheets, Slack, or Discord. If omitted, the platform runs in **safe simulation fallback mode** so you can still test full execution flows. |
| **🔒 Production Security** *(Required for Production)* | `JWT_SECRET`<br>`CREDENTIAL_ENCRYPTION_KEY` | Change these to secure 32+ character random strings before deploying to production to protect session tokens and encrypted OAuth credentials. |
| **🌐 Domains & URLs** *(Production)* | `CLIENT_URL`<br>`NEXT_PUBLIC_API_URL`<br>`NEXT_PUBLIC_WS_URL` | Change from `http://localhost:3000` / `http://localhost:4000` to your actual deployed domain names. |

---

### 3. Complete `.env` Reference & Annotated Example

```env
# ==============================================================================
# 1. CORE SERVER & RUNTIME (Defaults work out of the box)
# ==============================================================================
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# ==============================================================================
# 2. SECURITY & ENCRYPTION KEYS (Defaults work for dev; change for production)
# ==============================================================================
# Secret key used to sign JWT authentication tokens (min 32 characters recommended)
JWT_SECRET=agentflow_production_jwt_secret_key_32_chars_minimum_example
JWT_EXPIRES_IN=7d

# 32-byte key used for AES-256-GCM encryption of third-party credentials at rest
CREDENTIAL_ENCRYPTION_KEY=agentflow_32_byte_aes_gcm_secret_key_example123

# ==============================================================================
# 3. DATABASE & QUEUES (Leave empty for Zero-Config In-Memory Storage)
# ==============================================================================
# Example: mongodb://localhost:27017/agentflow (or MongoDB Atlas URI)
MONGODB_URI=

# Example: redis://localhost:6379
REDIS_URL=

# ==============================================================================
# 4. AI MODEL KEYS (Optional: Leave empty to use Deterministic Graph Engine)
# ==============================================================================
# Google Gemini API key (from https://aistudio.google.com/)
GEMINI_API_KEY=

# OpenRouter API key (from https://openrouter.ai/)
OPENROUTER_API_KEY=

# ==============================================================================
# 5. THIRD-PARTY OAUTH INTEGRATIONS (Optional: Leave empty for simulated dev mode)
# ==============================================================================
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:4000/api/integrations/oauth/google/callback

SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
SLACK_REDIRECT_URI=http://localhost:4000/api/integrations/oauth/slack/callback

DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
DISCORD_REDIRECT_URI=http://localhost:4000/api/integrations/oauth/discord/callback

# ==============================================================================
# 6. FRONTEND NEXT.JS PUBLIC ENDPOINTS
# ==============================================================================
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

---

## 🔑 Pre-Seeded Demo Account

For instant testing, a pre-configured Administrator account is created automatically upon initial launch:

| Attribute | Demo Credentials |
| :--- | :--- |
| **Email** | `demo@agentflow.ai` |
| **Password** | `Operator123!` |
| **Role** | `admin` |

*(You can also register any new account from the `/register` page or use the "Auto Fill" button on `/login`.)*

---

## 🧪 Running the Automated Test Suite

To run the full suite of automated unit, integration, cryptographic, and 5-agent orchestration tests:

```bash
cd server
npm test
```

### Verified Test Cases:
1. `AES-256-GCM Encryption & Decryption Integrity`
2. `Authentication System (Registration, Password Hashing at Cost 12, JWT)`
3. `AI Workflow Generation (Prompt to Graph Synthesis)`
4. `Planner Agent (Topological Sort, Kahn's Algorithm & Confidence Scores)`
5. `Execution Agent & Validation Agent Data Contracts`
6. `Recovery Agent (Fault Classification & Exponential Backoff)`
7. `End-to-End Orchestrator Pipeline Run (Full 5-Agent Execution)`

---

## 🧭 Platform User Guide & Walkthrough

### 1. Landing Page (`http://localhost:3000`)
- Multi-agent orchestration showcase, hero presentation, and navigation.

### 2. Operator Console / Dashboard (`/dashboard`)
- **MetricGrid**: Real-time stats on active pipelines, total executions, success rate, and average latency.
- **Recent Executions**: Quick-view table with status indicators and direct links to execution logs.
- **Live Agent Telemetry Feed**: Real-time event feed from all agent actions.

### 3. AI Prompt Workflow Builder (`/workflows/builder`)
- Enter a natural language directive or click one of the preset templates (e.g. *"When a customer sends an email, classify sentiment with AI, if negative post to Slack, otherwise append to Google Sheets"*).
- Click **"Generate Visual Workflow"** to synthesize the complete graph.
- Click **"Run Workflow"** to execute it through the agent chain.

### 4. Visual Workflow Editor (`/workflows/[id]`)
- **Left Palette**: Drag-and-drop triggers, AI tasks, Gmail, Slack, Discord, Google Sheets, Condition branches, and Delays.
- **Center Canvas**: Interactive React Flow graph with pan, zoom, custom handles, and animated connections.
- **Right Inspector**: Real-time properties editor to modify step parameters, prompts, templates, and target channels.

### 5. Live Execution Timeline Inspector (`/executions/[id]`)
- Real-time Socket.IO log streaming with color-coded agent badges (Planner, Execution, Validation, Recovery, Monitoring).
- Runtime controls to **Pause**, **Resume**, and **Cancel** in-flight executions.
- Output Inspector viewing step-by-step payloads, inputs, and diagnostics.

### 6. Third-Party Integrations (`/integrations`)
- Manage connections for Gmail, Slack, Discord, and Google Sheets with encrypted token storage and health checks.

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/register` — Register a new operator/admin account.
- `POST /api/auth/login` — Authenticate and receive JWT session token.
- `GET /api/auth/me` — Fetch current user profile.

### Workflows
- `GET /api/workflows/dashboard` — Aggregated metrics and telemetry feed.
- `GET /api/workflows` — List user workflows (with search & filtering).
- `POST /api/workflows` — Create a new workflow manually.
- `POST /api/workflows/generate` — Synthesize workflow graph from natural language prompt.
- `GET /api/workflows/:id` — Retrieve workflow details.
- `PUT /api/workflows/:id` — Update workflow structure, nodes, and edges.
- `POST /api/workflows/:id/duplicate` — Clone workflow.
- `POST /api/workflows/:id/execute` — Trigger execution run.
- `DELETE /api/workflows/:id` — Delete workflow.

### Executions
- `GET /api/executions` — List all execution runs.
- `GET /api/executions/:id` — Fetch execution snapshot and status.
- `GET /api/executions/:id/timeline` — Fetch detailed 5-agent timeline logs.
- `POST /api/executions/:id/pause` — Pause an active run.
- `POST /api/executions/:id/resume` — Resume a paused run.
- `POST /api/executions/:id/cancel` — Cancel a running execution.

### Integrations & Notifications
- `GET /api/integrations` — List connected integration providers.
- `GET /api/integrations/status` — Health check and credential validation.
- `GET /api/integrations/oauth/:provider/start` — Initiate OAuth flow.
- `GET /api/integrations/oauth/:provider/callback` — Complete OAuth handshake.
- `POST /api/integrations` — Manual credential configuration.
- `GET /api/notifications` — List operator alerts and execution notifications.
- `PUT /api/notifications/read-all` — Mark all notifications as read.
- `GET /api/health` — System heartbeat and memory status.

---

## 🛡️ Security & Auditing Specifications

- **Token Encryption**: Application-level AES-256-GCM cipher with random 12-byte IVs and 16-byte authentication tags.
- **Password Security**: bcrypt password hashing configured with cost factor 12.
- **Rate Limiting**: `express-rate-limit` protecting auth endpoints against brute force.
- **Headers & Compression**: `helmet` security headers, CORS origin locking, and gzip payload compression.
- **Sanitization**: Request validation via `express-validator` and select projection to never expose password hashes or plaintext tokens.
