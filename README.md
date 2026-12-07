# SkillSwap

**Learn by Teaching. Grow Together.**  
A modern full-stack peer-to-peer skill exchange, intelligent matching, and collaborative mentorship platform (v1.0.0).

---

## Overview

SkillSwap connects learners and practitioners who want to exchange knowledge reciprocally rather than relying purely on one-way paid courses or unstructured forums. Users list the skills they can **offer** and the skills they **want to learn**, discover explainable mutual matches, exchange structured requests, chat in real time over WebSockets, schedule dedicated learning sessions, and build verified peer reputation through session-linked ratings and reviews.

---

## Problem Statement

Most online learning experiences suffer from three common gaps:
1. **Financial and engagement barriers:** Traditional courses and private tutoring require upfront payment and lack two-way peer interaction.
2. **Unstructured community discovery:** General social platforms and forums make it hard to identify peers whose teaching strengths align cleanly with what you want to learn — and vice versa.
3. **Lack of follow-through:** Even when learners meet, there is rarely an integrated workflow to move from discovery to connection, live messaging, scheduled sessions, and verifiable feedback.

---

## Proposed Solution

SkillSwap solves these gaps with a focused, end-to-end collaborative learning workspace:
- **Explainable Mutual Matching:** Scores potential partners transparently across both learning and teaching directions, separating true bidirectional swaps from one-way mentorship opportunities.
- **Structured Exchange Lifecycle:** Guides users cleanly from profile and skill setup → discovery → skill exchange request → active connection → real-time chat → scheduled learning session → verified post-session review.
- **Responsive Dual-Theme Interface:** Pairs an editorial public landing experience with a distraction-free, light/dark workspace tailored for daily peer learning.

---

## Unique Selling Proposition (USP)

- **Bidirectional Explainability (No Black-Box Matching):** Every match surfaces the exact percentage compatibility, *Skills You Learn*, and *Skills You Teach* with deduplicated skill normalization so duplicate tags can never inflate scores.
- **Zero-Paywall Peer Reciprocity:** Built specifically around mutual knowledge exchange and transparent peer credibility grounded in completed learning sessions rather than unverified profile badges.
- **Unified Collaboration Pipeline:** Combines matching, connection governance, persistent Socket.IO chat, session lifecycle management, and real-time notifications in a single full-stack application.

---

## Core Features

- **Authentication & Account Security:** JWT authentication, `bcryptjs` (cost factor 12) password hashing, server-side validation, rate limiting (`authRateLimiter` & `apiRateLimiter`), ReDoS-safe regex escaping, CORS origin allowlisting, HTTP security headers, and protected client/API routes.
- **Profiles & Structured Skill Catalog:** Editable profile details, availability, bio, and normalized **Skills Offered** (with proficiency) and **Skills Wanted** (with target priority) backed by a shared skill catalog (`GET /api/users/skills/catalog`).
- **Intelligent Mutual Skill Matching (`/matches`):** Automatic deduplicated matching with circular compatibility indicators, Mutual vs. Mentorship separation, category filtering, and sorting.
- **User Exploration & Skill Exchange Requests (`/explore`, `/requests`):** Searchable, paginated user directory with outgoing/incoming skill exchange requests (`pending`, `accepted`, `rejected`, `cancelled`).
- **Connections & Real-Time Chat (`/connections`, `/messages`):** Active exchange partnerships tied directly to persistent conversations, real-time Socket.IO messaging, live online presence, typing indicators, and unread/read synchronization.
- **Learning Sessions & Ratings/Reviews (`/sessions`):** Propose, accept, reschedule, complete, or cancel scheduled sessions; submit 1–5 star ratings and written reviews after completed sessions, automatically recomputing peer averages.
- **Persistent & Real-Time Notifications (`/notifications`):** In-app notification center and top-bar glassmorphic popover delivering instant Socket.IO alerts for requests, acceptances, messages, session updates, reviews, and upcoming session reminders.
- **Warm Editorial + Precision SaaS UI & Dark Mode:** Custom SVG branding and illustrations, dual-theme light/dark palette (`#111118` dark canvas / `#FAF9F6` light canvas) with anti-FOUC initial load, OS preference detection, `localStorage` persistence, and accessible frosted glass popovers.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3, React Router DOM 7, Axios, Socket.IO Client 4, Lucide React |
| **Backend** | Node.js (>= 20), Express 5, Mongoose 9, Socket.IO 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv` |
| **Database** | MongoDB / MongoDB Atlas |
| **Testing & Quality** | Node.js built-in test runner (`node --test`), ESLint 10, Vite production bundler, `npm audit` |
| **Deployment Targets** | Vercel (Frontend SPA) · Render (Backend API + WebSockets) · MongoDB Atlas (Database) |

---

## System Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite SPA (Vercel)"]
  API["Express 5 REST API (/api/*) + Socket.IO (Render)"]
  Services["Domain Services (Matching, Explore, Requests, Chat, Sessions, Reviews, Notifications)"]
  DB["MongoDB Atlas (Mongoose 9 ODM)"]

  Client -- "HTTPS JSON + JWT Bearer" --> API
  Client <-- "WSS Socket.IO + JWT Handshake" --> API
  API --> Services
  Services --> DB
```

### Database Collections (`server/models/`)

1. `User` — Identity, hashed credentials (`select: false`), bio, availability, ratings summary, and embedded offered/wanted skill subdocuments with `normalizedName` indexes.
2. `SkillExchangeRequest` — Sender, recipient, offered/requested skill focus, note, and lifecycle status.
3. `Connection` — Canonical sorted participant pair backing active peer exchanges.
4. `Conversation` & `Message` — Participant pairs, last message metadata, text payloads, and read tracking.
5. `Session` — Connection/participant references, scheduled timestamp, duration, meeting link/notes, and status (`proposed`, `accepted`, `completed`, `cancelled`).
6. `Review` — Verified session-linked ratings (`1–5`), written feedback, and unique `{ session, reviewer }` constraint.
7. `Notification` — Persistent user alerts linked to related entities and read states.

---

## Intelligent Mutual Skill Matching Algorithm

Implemented in `server/services/matchingService.js`:

1. **Skill Deduplication:** User skills are normalized by `normalizedName` into unique maps so duplicate entries never inflate compatibility.
2. **Directional Overlap:**
   - **Learning Compatibility** $= \text{round}\left(\frac{|\text{My Wanted} \cap \text{Their Offered}|}{|\text{My Wanted}|} \times 100\right)$
   - **Teaching Compatibility** $= \text{round}\left(\frac{|\text{Their Wanted} \cap \text{My Offered}|}{|\text{Their Wanted}|} \times 100\right)$
3. **Classification:**
   - **Mutual Match (`isMutual = true`):** Both directional overlaps have $\ge 1$ skill; `compatibilityScore = Math.round((learningCompatibility + teachingCompatibility) / 2)`.
   - **One-Way Mentorship:** Ranked separately when overlap exists in only one direction so bidirectional swaps always take priority.

---

## Project Structure

```text
skillswap/
├── .gitignore
├── PROJECT_PROGRESS.md
├── README.md
├── render.yaml                      # Render Web Service deployment spec
├── client/
│   ├── .env.example
│   ├── index.html                   # Anti-FOUC theme bootstrap + fonts
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js           # Dual-theme RGB CSS token scales
│   ├── vercel.json                  # SPA rewrite rules for Vercel
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                  # Route definitions with React.lazy + Suspense
│       ├── index.css                # CSS theme tokens & frosted glass utilities
│       ├── components/              # UI primitives, modals, cards, AppLayout, BrandLogo, illustrations
│       ├── constants/skillCatalog.js
│       ├── context/                 # AuthContext, NotificationContext, SocketContext, ThemeContext, ToastContext
│       ├── hooks/                   # useAuth, useDebouncedValue, useNotifications, useSocket, useTheme, useToast
│       ├── pages/                   # 19 public & authenticated views (Home, Dashboard, Matches, Messages, Sessions, etc.)
│       └── services/api.js          # Axios client + JWT interceptors
└── server/
    ├── .env.example
    ├── app.js                       # Express 5 app, trust proxy, security headers, CORS, rate limiters, /api/health
    ├── server.js                    # HTTP + Socket.IO server & graceful SIGTERM/SIGINT shutdown
    ├── config/
    │   ├── db.js                    # MongoDB connection
    │   └── env.js                   # Env validation & production origin checks
    ├── controllers/                 # Route handlers per resource
    ├── middleware/                  # authMiddleware, errorMiddleware, rateLimitMiddleware
    ├── models/                      # 8 Mongoose schemas
    ├── routes/                      # 10 Express API route modules
    ├── services/                    # Business logic layer
    ├── socket/socketHandler.js      # Authenticated real-time events & presence
    ├── tests/                       # 8 automated Node test suites
    └── utils/                       # AppError, profileUtils, skillCatalog, validators
```

---

## Local Installation & Setup

### Prerequisites
- Node.js `>= 20.0.0`
- npm `>= 10`
- A MongoDB connection string (local MongoDB or MongoDB Atlas)

### 1. Clone & Install Dependencies

```bash
git clone <your-repository-url>
cd skillswap

cd server
npm install

cd ../client
npm install
```

### 2. Configure Environment Variables

Copy the example environment files and populate your own values (never commit `.env` files):

- `server/.env` (from `server/.env.example`):
  - `PORT` (default `5000`)
  - `NODE_ENV` (`development` or `production`)
  - `MONGO_URI` (MongoDB connection string)
  - `JWT_SECRET` (strong random secret string)
  - `JWT_EXPIRES_IN` (e.g., `7d`)
  - `CLIENT_URL` (comma-separated allowed frontend origin(s), e.g., `http://localhost:5173`)
  - `BCRYPT_SALT_ROUNDS` (default `12`)
- `client/.env` (from `client/.env.example`):
  - `VITE_API_URL` (e.g., `http://localhost:5000/api`)
  - `VITE_SOCKET_URL` (e.g., `http://localhost:5000`)

### 3. Run Locally

```bash
# Terminal 1 — Backend API & Socket.IO (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
cd client
npm run dev
```

---

## API Overview

| Group | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Health** | `/api/health` | `GET /` (status, database state, uptime, timestamp) |
| **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `POST /logout`, `PUT /password` |
| **Users & Skills** | `/api/users` | `GET /skills/catalog`, `GET /explore`, `GET\|PUT /profile`, `GET /:id`, `POST\|PUT\|DELETE /skills/offered(/:skillId)`, `POST\|PUT\|DELETE /skills/wanted(/:skillId)` |
| **Matches** | `/api/matches` | `GET /`, `GET /recommendations`, `GET /:userId` |
| **Requests** | `/api/requests` | `GET /`, `POST /`, `PATCH /:id/accept`, `PATCH /:id/reject`, `PATCH /:id/cancel` |
| **Connections** | `/api/connections` | `GET /`, `GET /:id`, `PATCH /:id/end` |
| **Conversations** | `/api/conversations` | `GET /`, `POST /` |
| **Messages** | `/api/messages` | `GET /:conversationId`, `POST /:conversationId` |
| **Sessions** | `/api/sessions` | `GET /`, `POST /`, `PATCH /:id/accept`, `PATCH /:id/reschedule`, `PATCH /:id/complete`, `PATCH /:id/cancel` |
| **Reviews** | `/api/reviews` | `POST /`, `GET /me`, `GET /user/:userId` |
| **Notifications** | `/api/notifications` | `GET /`, `PATCH /read-all`, `PATCH /:id/read` |

Real-time WebSocket communication runs via Socket.IO with JWT handshake verification for presence, conversation rooms, live chat messages, typing status, read receipts, and real-time notification push.

---

## Testing & Verification

```bash
# Backend integration & unit suite (8 test files)
cd server
npm test

# Frontend lint & production bundle check
cd client
npm run lint
npm run build
```

---

## Deployment Architecture (Vercel + Render + MongoDB Atlas)

- **Frontend (Vercel):** Set Root Directory to `client`. `client/vercel.json` handles SPA client-side routing rewrites (`/(.*) -> /index.html`). Configure `VITE_API_URL` and `VITE_SOCKET_URL` to point to the Render backend URL (`https://<your-render-service>.onrender.com/api` and `https://<your-render-service>.onrender.com`).
- **Backend (Render):** Defined via root `render.yaml` (`rootDir: server`, `npm install`, `npm start`, `healthCheckPath: /api/health`). Uses `app.set("trust proxy", 1)` for accurate rate-limiting behind Render's reverse proxy and handles `SIGTERM`/`SIGINT` for clean shutdowns. Configure `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` (`https://<your-vercel-domain>`).
- **Database (MongoDB Atlas):** Managed cloud cluster connected via TLS `mongodb+srv://` URI in `MONGO_URI`.

---

## Interface Highlights (v1.0.0)

- **Public Experience:** Asymmetric editorial landing page (`/`), About (`/about`), How It Works (`/how-it-works`), and split-screen authentication (`/login`, `/register`) featuring custom SVG skill-exchange visuals.
- **Workspace Experience:** Grouped collapsible sidebar navigation, dual-theme Light & Dark mode toggle (`ThemeContext`), frosted glass notification & user popovers, circular SVG compatibility badges (`MatchCard`), tabbed request/session management, and split-pane live chat.

---

## Future Scope (Post-v1.0.0 Roadmap)

The following capabilities are planned for future iterations beyond v1.0.0:
- Built-in WebRTC / video room integration for live remote sessions
- External calendar sync (iCalendar / Google Calendar invites)
- Skill verification challenges or portfolio artifact attachments
- Email digest notifications and password-reset recovery emails
- Automated GitHub Actions CI workflow for PR linting and test gating
