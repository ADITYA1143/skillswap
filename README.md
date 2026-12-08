# SkillSwap

**Learn by Teaching. Grow Together.**  
*A full-stack peer-to-peer skill exchange, explainable mutual matching, and real-time mentorship platform.*

![Version](https://img.shields.io/badge/release-v1.0.0-3730A3?style=flat-square)
![React](https://img.shields.io/badge/React-19-0F766E?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-111118?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=flat-square&logo=socketdotio&logoColor=white)

- **Live Application:** [https://skillswap-orcin-omega.vercel.app](https://skillswap-orcin-omega.vercel.app)
- **Backend Health Endpoint:** [https://skillswap-api-8cnc.onrender.com/api/health](https://skillswap-api-8cnc.onrender.com/api/health)
- **Architecture & Diagrams:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Technical Documentation:** [docs/TECHNICAL_DOCUMENTATION.md](docs/TECHNICAL_DOCUMENTATION.md)

---

## Overview

SkillSwap helps learners and practitioners exchange skills reciprocally instead of relying strictly on paid one-way tutoring or unstructured chat forums. Users declare what they can **teach** and what they want to **learn**, discover peers ranked by an explainable bidirectional matching score, establish verified connections, communicate in real time over authenticated WebSockets, schedule dedicated learning sessions, and build reputation through post-session ratings and reviews.

---

## Problem Statement & Proposed Solution

### The Problem
1. **Cost & engagement barriers:** Conventional courses and 1-on-1 tutoring lock peer learning behind paywalls and discourage reciprocal knowledge sharing.
2. **Poor discovery signals:** General community directories rarely match people whose teaching strengths align cleanly with another user's learning goals in both directions.
3. **Fragmented follow-through:** Even after learners connect, switching across disconnected tools for chat, scheduling, reminders, and feedback causes exchanges to stall.

### The Solution
SkillSwap unifies the entire peer-exchange lifecycle inside one full-stack workspace:
- **Explainable Mutual Matching:** Computes transparent directional percentages (`Learning Compatibility` and `Teaching Compatibility`) using normalized, deduplicated skill maps, separating true mutual swaps from one-way mentorship opportunities.
- **Governed Collaboration Pipeline:** Enforces strict lifecycle transitions across skill exchange requests, active connections, persistent Socket.IO chat, session scheduling/completion, session-locked 1–5 star reviews, and real-time notifications.
- **Dual-Theme SaaS Experience:** Combines a *Warm Editorial* public landing showcase with a focused, responsive Light & Dark workspace.

---

## Key Features & Unique Selling Points

- **Explainable Bidirectional Matching (USP):** No black-box ranking — every `MatchCard` displays a circular compatibility score, overlapping *Skills You Learn* and *Skills You Teach*, and a plain-language match explanation, while deduplicating normalized skill names so duplicate entries cannot inflate scores.
- **Structured Profile & Normalized Skill Catalog:** Manage bio, availability, experience level, offered skills (proficiency + category), and wanted skills (current level + goal) backed by `/api/users/skills/catalog`.
- **Explore Directory & Skill Exchange Requests:** Searchable, paginated discovery (`/explore`) paired with duplicate-guarded request workflows (`Pending` → `Accepted` / `Rejected` / `Cancelled`) in `/requests`.
- **Connections & Authenticated Real-Time Chat:** Active partnerships (`/connections`) unlock persistent conversations (`/messages`) with live Socket.IO message delivery, multi-tab online presence, typing indicators, and read receipts.
- **Learning Sessions & Verified Reviews:** Propose, confirm, reschedule, complete, or cancel sessions (`/sessions`), then unlock unique post-completion reviews (`1–5` overall, teaching quality, and communication ratings) that automatically recompute peer averages.
- **Persistent & Real-Time Notifications:** In-app notification inbox (`/notifications`) and frosted glass header popover delivering instant Socket.IO alerts and automated 24-hour upcoming session reminders.
- **Dual-Theme UI/UX (Light & Dark Mode):** Synchronous anti-FOUC initialization, OS preference detection, `localStorage` persistence, responsive mobile/tablet/desktop layouts, and WCAG-verified contrast.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3, React Router DOM 7, Axios, Socket.IO Client 4, Lucide React |
| **Backend** | Node.js (>= 20.0.0), Express 5, Mongoose 9, Socket.IO 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv` |
| **Database** | MongoDB Atlas (M0 cluster, separate isolated `skillswap_prod` database) |
| **Testing & Quality** | Node.js built-in test runner (`node --test`), ESLint 10, Vite bundler, `npm audit` |
| **Hosting** | Vercel Hobby (Frontend SPA) · Render Free Singapore (Backend API + WSS) · MongoDB Atlas Mumbai (Database) |

---

## Application Screenshots

All screenshots below were captured directly from the live production deployment ([skillswap-orcin-omega.vercel.app](https://skillswap-orcin-omega.vercel.app)).

### Landing Experience — Light & Dark Theme Preview
<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Landing%20page%20Ltheme.png" alt="SkillSwap public landing page in light theme showing hero typography and Mutual Exchange Engine preview" width="100%" />
      <br /><sub><strong>Landing Page (Light Theme)</strong> — Editorial hero &amp; bidirectional exchange preview</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Landing%20page%20Dtheme.png" alt="SkillSwap public landing page in dark theme with cobalt and botanical accents" width="100%" />
      <br /><sub><strong>Landing Page (Dark Theme)</strong> — High-contrast dark canvas &amp; theme switcher</sub>
    </td>
  </tr>
</table>

### Core Workspace Highlights
<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Dashboard%20page.png" alt="Personalized SkillSwap dashboard displaying completion progress, live metrics, recommended matches, and activity" width="100%" />
      <br /><sub><strong>Learning Workspace Dashboard</strong> — Live exchange stats, match spotlight &amp; recent activity</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Skill%20matching%20page.png" alt="Skill matching page showing a 100 percent mutual swap card with directional learning and teaching breakdowns" width="100%" />
      <br /><sub><strong>Explainable Skill Matching</strong> — Bidirectional percentages &amp; directional skill breakdown</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Real-time%20messaging%20page.png" alt="Real-time messaging workspace with live Socket.IO status, online presence dot, chat bubbles, and read receipts" width="100%" />
      <br /><sub><strong>Real-Time Messaging</strong> — Live Socket.IO delivery, presence &amp; read receipts</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Learning%20session%20page.png" alt="Learning sessions management screen showing a proposed session with confirm, reschedule, and cancel actions" width="100%" />
      <br /><sub><strong>Learning Sessions</strong> — Scheduled session cards with confirm, reschedule &amp; cancel actions</sub>
    </td>
  </tr>
</table>

### Mobile Responsiveness (`390px` Viewport)
<table>
  <tr>
    <td width="38%" align="center">
      <img src="docs/screenshots/Mobile%20responsive%20page.png" alt="Responsive mobile layout of the SkillSwap dashboard at mobile width with drawer toggle and stacked KPI cards" width="260" />
    </td>
    <td width="62%">
      <strong>Responsive Across Desktop, Tablet &amp; Mobile</strong>
      <ul>
        <li>Collapsible slide-out navigation drawer with top-bar quick actions (Theme toggle, Notification bell &amp; Account menu).</li>
        <li>Clean single/two-column KPI card reflow without horizontal overflow.</li>
        <li>Consistent dual-theme typography, touch-friendly action buttons, and accessible contrast across viewports.</li>
      </ul>
    </td>
  </tr>
</table>

<details>
<summary><strong>Explore Complete Feature Gallery (Authentication, Profile, Discovery, Requests, Confirmed Sessions, Reviews &amp; Notifications — 8 screenshots)</strong></summary>
<br />
<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Log-in%20page.png" alt="Split-screen SkillSwap login page in dark theme" width="100%" />
      <br /><sub><strong>Sign In (<code>/login</code>)</strong> — Split-screen editorial workspace sign-in</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Sign-in%20page.png" alt="Split-screen SkillSwap account registration page showing password strength criteria" width="100%" />
      <br /><sub><strong>Account Registration (<code>/register</code>)</strong> — Split-screen onboarding &amp; password rules</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Profile%20and%20skills%20page.png" alt="User profile and normalized offered and wanted skills management screen" width="100%" />
      <br /><sub><strong>Profile &amp; Skills Manager</strong> — Offered (Cobalt) vs. Wanted (Botanical) skill lists</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Explore%20page.png" alt="Explore peers directory with search input, category, proficiency, peer type, and sort filters" width="100%" />
      <br /><sub><strong>Explore Skills &amp; Peers</strong> — Debounced search, multi-filter toolbar &amp; compatibility badge</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Requests%20page.png" alt="Skill exchange requests inbox displaying an incoming pending exchange proposal" width="100%" />
      <br /><sub><strong>Skill Exchange Requests</strong> — Incoming &amp; outgoing request tabs with accept/reject actions</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Learning%20session%20page%20%28Session%20confirmed%29.png" alt="Confirmed learning session showing green confirmation status banner and Mark Completed control" width="100%" />
      <br /><sub><strong>Session Confirmation State</strong> — Live status banner &amp; <em>Mark Completed</em> workflow</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/Ratings%20and%20review%20page.png" alt="Verified post-session ratings and feedback card displaying overall, teaching quality, and communication scores" width="100%" />
      <br /><sub><strong>Verified Ratings &amp; Reviews</strong> — Session-linked 1–5 overall, teaching &amp; communication scores</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/Notification%20dropdown%20page.png" alt="Frosted glass notification popover open over the dashboard displaying real-time review and session alerts" width="100%" />
      <br /><sub><strong>Frosted Glass Notification Popover</strong> — Live WebSocket alerts with unread controls</sub>
    </td>
  </tr>
</table>
</details>

---

## System Architecture

```mermaid
flowchart LR
  User["Browser Client (Vercel SPA - HTTPS / WSS)"]
  API["Express 5 REST API & Socket.IO Server (Render)"]
  Services["Domain Services & Middleware (JWT, Rate Limit, CORS, Matching, Chat, Sessions)"]
  DB[("MongoDB Atlas (skillswap_prod)")]

  User -- "HTTPS JSON + JWT Bearer" --> API
  User <-- "WSS Socket.IO + JWT Handshake" --> API
  API --> Services
  Services --> DB
```

For full entity relationships, auth/matching/messaging/session sequence diagrams, and deployment topology, see **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

---

## Skill Matching Algorithm Overview

Implemented in `server/services/matchingService.js`:

1. **Skill Deduplication:** User skills are keyed by `normalizedName` (trimmed, whitespace-collapsed, lowercased) so repeated entries never inflate scores.
2. **Directional Compatibility:**
   - $\text{Learning Compatibility} = \text{round}\left(\frac{|\text{My Wanted} \cap \text{Their Offered}|}{|\text{My Wanted}|} \times 100\right)$
   - $\text{Teaching Compatibility} = \text{round}\left(\frac{|\text{Their Wanted} \cap \text{My Offered}|}{|\text{Their Wanted}|} \times 100\right)$
3. **Classification:**
   - **Mutual Match (`matchType = "mutual"`):** $\ge 1$ complementary skill in **both** directions → `compatibilityScore = round((learningCompatibility + teachingCompatibility) / 2)`.
   - **Mentorship (`"mentorship_for_me"` / `"i_can_mentor"`):** One-directional overlap ranked separately beneath mutual matches.

---

## Security Implementation

- **Password & Token Security:** Passwords hashed via `bcryptjs` (cost factor `12`) with `select: false` on `User.password`; stateless JWT verification in `protect` HTTP middleware and `io.use()` Socket.IO handshake.
- **Abuse & Injection Defenses:** `authRateLimiter` (`20` req / `15` min) on login/register, `apiRateLimiter` (`180` req / `1` min) across `/api/*`, ReDoS-safe regex escaping on search filters, `1mb` JSON body limit, and Mongoose schema/validator enforcement.
- **Browser & Transport Protection:** Exact-match `CLIENT_URL` CORS allowlist returning `403 CORS_FORBIDDEN` for unknown origins, `X-Powered-By` disabled, security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`), production error stack masking, and cleaned Git history with least-privilege Atlas database roles.

---

## Project Structure

```text
skillswap/
├── PROJECT_PROGRESS.md              # Phase-by-phase build & verification log
├── README.md
├── render.yaml                      # Render Web Service config
├── docs/
│   ├── ARCHITECTURE.md              # 9 Mermaid technical & deployment diagrams
│   └── TECHNICAL_DOCUMENTATION.md   # Requirements, modules, DB, API & security spec
├── client/
│   ├── .env.example
│   ├── index.html                   # Anti-FOUC theme init & fonts
│   ├── tailwind.config.js           # Dual-theme RGB CSS token scales
│   ├── vercel.json                  # SPA rewrite rules
│   └── src/                         # App, Contexts, Hooks, Services, Components & 19 Pages
└── server/
    ├── .env.example
    ├── app.js                       # Express 5 app, trust proxy, CORS, headers, /api/health
    ├── server.js                    # HTTP + Socket.IO boot & graceful SIGTERM/SIGINT shutdown
    ├── config/env.js                # Environment validation & origin parsing
    ├── controllers/                 # Route handlers per resource
    ├── middleware/                  # protect, errorHandler, rateLimitMiddleware
    ├── models/                      # 8 Mongoose models with compound indexes
    ├── routes/                      # 10 API route modules
    ├── services/                    # Pure & DB business logic layer
    ├── socket/socketHandler.js      # Authenticated WebSocket events & presence
    ├── tests/                       # 8 automated Node test suites
    └── utils/                       # AppError, profileUtils, skillCatalog, validators
```

---

## Local Installation & Setup

### Prerequisites
- **Node.js** `>= 20.0.0` & **npm** `>= 10`
- **MongoDB** (local instance or MongoDB Atlas URI)

### 1. Clone & Install

```bash
git clone https://github.com/ADITYA1143/skillswap.git
cd skillswap

cd server && npm ci
cd ../client && npm ci
```

### 2. Configure Environment Templates (Never Commit `.env`)

Copy `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env`:

- **`server/.env`:**
  - `PORT=5000`
  - `NODE_ENV=development`
  - `MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/skillswap?retryWrites=true&w=majority`
  - `JWT_SECRET=<strong_random_32+_char_secret>`
  - `JWT_EXPIRES_IN=1d`
  - `CLIENT_URL=http://localhost:5173`
- **`client/.env`:**
  - `VITE_API_URL=http://localhost:5000/api`
  - `VITE_SOCKET_URL=http://localhost:5000`

### 3. Start Local Servers

```bash
# Terminal 1 — Backend API & Socket.IO (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
cd client && npm run dev
```

---

## Testing & Verification Results

- **Automated Backend Suite (`cd server && npm test`):** **34/34 passed** (`0` failed, `0` skipped) across 8 suites verifying auth/JWT/CORS/rate limiting, profile & normalized skill CRUD, mutual matching math, explore/request rules, active-connection chat & Socket.IO auth, session/review constraints, notification delivery, and end-to-end workflow logic.
- **Automated Frontend Quality (`cd client && npm run lint && npm run build`):** ESLint `0` errors / `0` warnings; Vite production build (`2377` modules) passes cleanly.
- **Backend Dependency Audit (`cd server && npm audit --omit=dev`):** **0 production vulnerabilities**.
- **Live Production Verification (Phase 14 & Phase 15):**
  - Automated live checks confirmed HTTP `200` on `/api/health` (`database: "connected"`), `204` CORS preflight, `403 CORS_FORBIDDEN` for disallowed origins, `401 NO_TOKEN` for unauthenticated API calls, `200` SPA routes on Vercel, zero leaked secrets in bundle, and WSS `Authentication required` rejection for unauthenticated sockets.
  - Manual end-to-end production testing across two dedicated user accounts confirmed **`30/30` test cases passed** (`0` failures).

---

## Production Deployment Architecture

| Service | Host & Tier | Deployment Details |
| :--- | :--- | :--- |
| **Frontend** | **Vercel** (Hobby Free) | Deployed from `main` (`client/` root, `npm run build` → `dist`), SPA routing via `client/vercel.json`, connected to Render via `VITE_API_URL` & `VITE_SOCKET_URL` |
| **Backend** | **Render** (Free, Singapore) | Deployed from `main` (`server/` root, `npm ci` / `npm start`), `healthCheckPath: /api/health` (returns `503` when DB disconnected), `app.set("trust proxy", 1)`, `CLIENT_URL=https://skillswap-orcin-omega.vercel.app` |
| **Database** | **MongoDB Atlas** (M0 Free, AWS Mumbai `ap-south-1`) | Dedicated isolated `skillswap_prod` database, least-privilege `skillswap_prod_app` (`readWrite@skillswap_prod`), restricted to Render Singapore outbound CIDRs + admin IP |

---

## Known Limitations

- **Render Free Tier Cold Starts:** Instances spin down after ~15 minutes of inactivity (~30–50s wake-up delay on the next request and temporary disconnect of idle Socket.IO connections until automatic client reconnect).
- **Atlas M0 Quotas & Shared Egress:** `512 MB` total shared storage and `500` concurrent connections per node; Atlas Network Access allows Render's shared regional Singapore outbound CIDRs rather than a paid dedicated static IP.
- **Accepted Frontend Build-Time Advisory:** `npm audit` reports `GHSA-37g9-w4hg-h9qr` on transitive `ws@8.21.3` under `socket.io-client@4.8.4`; unreachable in browser Vite builds (which resolve `engine.io-client/build/esm/transports/websocket.js` using native `WebSocket`). Server runs patched `ws@8.23.1`.

---

## Future Enhancements

- Built-in WebRTC / live audio-video study rooms inside scheduled sessions
- Two-way calendar sync (iCalendar / Google Calendar invites)
- Portfolio evidence links & peer endorsement milestones
- Email verification, password reset recovery emails & digest notifications
- Automated GitHub Actions CI pipeline gating PRs on `npm test`, `npm run lint`, and `npm run build`
