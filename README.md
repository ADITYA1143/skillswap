# SkillSwap – Peer Learning & Mentorship Platform

> **Learn by Teaching. Grow Together.**  
> A full-stack MERN + Socket.IO platform where students and learners exchange skills directly without monetary transactions.

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Intelligent Mutual Skill Matching Algorithm](#intelligent-mutual-skill-matching-algorithm)
5. [Database Architecture](#database-architecture)
6. [Project Structure](#project-structure)
7. [Installation & Local Setup](#installation--local-setup)
8. [Environment Variables](#environment-variables)
9. [REST API & Socket.IO Reference](#rest-api--socketio-reference)
10. [Testing](#testing)
11. [Deployment Guide (Vercel & Render)](#deployment-guide-vercel--render)

---

## Overview

Every user on SkillSwap can act as both a **mentor** and a **learner**:

- **Skill Profiles:** List skills you can teach (with category, proficiency, and description) and skills you want to learn (with current level and learning goal), plus bio, education, institution, availability, and learning preferences.
- **Mutual Skill Matching:** Dynamically computes bidirectional compatibility scores, ranking genuine two-way swaps separately from one-directional mentorship opportunities.
- **Explore & Exchange Requests:** Search and filter peers by name, skill, category, proficiency, and match type; send, accept, reject, or cancel exchange requests.
- **Connections & Real-Time Chat:** Accepted requests establish active connections that unlock private Socket.IO chat with online/offline presence, typing indicators, unread counts, and read receipts.
- **Session Scheduling & Reviews:** Propose, confirm, reschedule, complete, and cancel 1-on-1 sessions across timezones, followed by 1–5 star ratings (overall, teaching quality, communication) and written reviews.
- **Real-Time Notifications:** Persistent in-app notifications and upcoming 24-hour session reminders delivered over REST + Socket.IO.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v3.4, React Router DOM 7, Axios, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express 5, Mongoose 9, MongoDB, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Socket.IO |
| **Testing** | Node.js built-in test runner (`node --test`), ESLint 10, Vite production bundler |

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Client (React + Vite + Tailwind v3)"]
    UI["Pages & UI Components"]
    CTX["Auth / Socket / Notification Contexts"]
    AX["Axios Client (Bearer JWT)"]
    SIO_C["Socket.IO Client"]
    UI --> CTX
    CTX --> AX
    CTX --> SIO_C
  end

  subgraph Server["Server (Express 5 + Socket.IO)"]
    SEC["Security Headers + CORS + Rate Limiters"]
    AUTH["JWT Auth Middleware (protect)"]
    CTRL["REST Controllers"]
    SVC["Domain Services (Matching, Explore, Requests, Chat, Sessions, Reviews, Notifications)"]
    SIO_S["Socket.IO Server (JWT Handshake & Room Auth)"]
    SEC --> AUTH --> CTRL --> SVC
    SIO_S --> SVC
  end

  subgraph DB["Database (MongoDB / Atlas)"]
    COL["Users · Requests · Connections · Conversations · Messages · Sessions · Reviews · Notifications"]
  end

  AX -->|"HTTPS / REST (/api/*)"| SEC
  SIO_C <-->|"WebSocket / Polling"| SIO_S
  SVC <-->|"Mongoose ODM"| COL
```

---

## Intelligent Mutual Skill Matching Algorithm

Implemented in `server/services/matchingService.js`:

1. **Normalization & Deduplication:** Skill names are normalized (`trim`, collapse whitespace, lowercase) and deduplicated into unique sets (`myOffered`, `myWanted`, `theirOffered`, `theirWanted`) so repeated entries cannot inflate scores.
2. **Bidirectional Comparison:**
   - `skillsTheyCanTeachMe` = intersection of `myWanted` and `theirOffered`.
   - `skillsICanTeachThem` = intersection of `myOffered` and `theirWanted`.
3. **Compatibility Scoring (Division-by-Zero Safe):**
   $$\text{Learning Compatibility} = \begin{cases} \text{round}\left(\frac{|\text{skillsTheyCanTeachMe}|}{|\text{myWanted}|} \times 100\right), & |\text{myWanted}| > 0 \\ 0, & \text{otherwise} \end{cases}$$
   $$\text{Teaching Compatibility} = \begin{cases} \text{round}\left(\frac{|\text{skillsICanTeachThem}|}{|\text{theirWanted}|} \times 100\right), & |\text{theirWanted}| > 0 \\ 0, & \text{otherwise} \end{cases}$$
4. **Mutual vs. Mentorship Classification:**
   - **Mutual Swap (`isMutual: true`):** Requires $\ge 1$ matching skill in **both** directions. Score is $\text{round}\left(\frac{\text{Learning} + \text{Teaching}}{2}\right)$.
   - **One-Directional Mentorship (`mentorship_for_me` / `i_can_mentor`):** Grouped separately in `mentorshipOpportunities` so one-sided matches are never mislabeled as mutual exchanges.
5. **Explainability & Ranking:** Every match returns matched skill lists in both directions, a human-readable explanation, and current relationship status (`none`, `connected`, `pending_sent`, `pending_received`).

---

## Database Architecture

```mermaid
erDiagram
  USER ||--o{ SKILL_EXCHANGE_REQUEST : "sends / receives"
  USER ||--o{ CONNECTION : "participates"
  SKILL_EXCHANGE_REQUEST ||--o| CONNECTION : "creates"
  CONNECTION ||--o| CONVERSATION : "unlocks"
  CONVERSATION ||--o{ MESSAGE : "contains"
  CONNECTION ||--o{ SESSION : "schedules"
  SESSION ||--o{ REVIEW : "receives"
  USER ||--o{ NOTIFICATION : "receives"
```

| Collection | Key Fields & Constraints |
| --- | --- |
| `users` | `name`, normalized unique `email`, `password` (`select: false`), `bio`, `education`, `institution`, `location`, `skillsOffered[]`, `skillsWanted[]`, `experienceLevel`, `learningPreferences[]`, `availability`, `averageRating`, `reviewCount`, `completedSessions`, `profileCompleted` |
| `skillexchangerequests` | `sender`, `receiver`, `offeredSkill`, `requestedSkill`, `message`, `status` (`Pending`\|`Accepted`\|`Rejected`\|`Cancelled`), partial unique `{ sender, receiver }` index for `Pending` |
| `connections` | Sorted `users[2]`, unique `pairKey`, `request`, `exchangedSkills[]`, `status` (`Active`\|`Ended`), `connectedAt`, `endedAt` |
| `conversations` | `participants[2]`, unique `pairKey`, `connection`, `lastMessage`, `lastMessageAt` |
| `messages` | `conversation`, `sender`, `content`, `readBy[]`, `createdAt` |
| `sessions` | `connection`, `participants[2]`, `proposer`, `mentor`, `learner`, `title`, `skill`, `scheduledAt` (UTC), `timezone`, `durationMinutes`, `meetingLink`, `status` (`Proposed`\|`Confirmed`\|`Completed`\|`Cancelled`) |
| `reviews` | `session`, `reviewer`, `reviewedUser`, `rating`, `teachingQuality`, `communication`, `comment`, unique `{ session, reviewer }` index |
| `notifications` | `recipient`, `actor`, `type`, `title`, `message`, `link`, `resourceId`, `read`, `readAt` |

---

## Project Structure

```text
skillswap/
├── client/
│   ├── src/
│   │   ├── components/       # AppLayout, Navbar, Footer, MatchCard, UserCard, ChatWindow, etc.
│   │   ├── constants/        # Skill categories, levels & common skills catalog
│   │   ├── context/          # AuthContext, SocketContext, NotificationContext
│   │   ├── hooks/            # useAuth, useSocket, useNotifications, useDebouncedValue
│   │   ├── pages/            # Home, About, HowItWorks, Dashboard, Explore, Matches, Requests, Connections, Messages, Sessions, Notifications, Profile, EditProfile, PublicProfile, Onboarding, Settings, Login, Register, NotFound
│   │   ├── services/         # Axios instance + Bearer token & 401 interceptor
│   │   └── App.jsx           # Route-split React Router configuration
│   ├── .env.example
│   ├── vercel.json           # SPA rewrite config for Vercel
│   └── package.json
│
├── server/
│   ├── config/               # Env validation & CORS origin allowlist
│   ├── controllers/          # Auth, User, Match, Request, Connection, Conversation, Message, Session, Review, Notification
│   ├── middleware/           # JWT protect, rate limiters, centralized error handler
│   ├── models/               # Mongoose schemas & indexes
│   ├── routes/               # Express 5 modular routers
│   ├── services/             # Pure business logic & matching engine
│   ├── socket/               # Socket.IO JWT auth, presence, room chat & notifications
│   ├── tests/                # Node test suites
│   ├── utils/                # AppError, validators, profileUtils, skillCatalog
│   ├── app.js                # Express app factory
│   ├── server.js             # HTTP + Socket.IO + MongoDB bootstrap
│   ├── .env.example
│   └── package.json
│
├── render.yaml               # Render web service blueprint
├── PROJECT_PROGRESS.md
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- Node.js `>= 20.0.0`
- npm
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone and Checkout Development Branch
```bash
git clone https://github.com/ADITYA1143/skillswap.git
cd skillswap
git checkout dev
```

### 2. Configure & Start Backend
```bash
cd server
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and CLIENT_URL in server/.env
npm run dev
```
The API and Socket.IO server run on `http://localhost:5000`.

### 3. Configure & Start Frontend
```bash
cd ../client
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm run dev
```
The Vite client runs on `http://localhost:5173`.

---

## Environment Variables

### `server/.env` (see [server/.env.example](file:///c:/Users/Aditya/OneDrive/Desktop/Aditya/skillswap/server/.env.example))
| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Server listening port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Strong random secret (32+ chars) | `<random-hex>` |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated | `http://localhost:5173` |

### `client/.env` (see [client/.env.example](file:///c:/Users/Aditya/OneDrive/Desktop/Aditya/skillswap/client/.env.example))
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend REST base URL | `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Backend Socket.IO origin | `http://localhost:5000` |

---

## REST API & Socket.IO Reference

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /`, `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `PUT /api/auth/password` |
| **Users & Skills** | `GET /api/users/skills/catalog`, `GET /api/users/explore`, `GET /api/users/profile`, `PUT /api/users/profile`, `POST\|PUT\|DELETE /api/users/skills/offered(/:skillId)`, `POST\|PUT\|DELETE /api/users/skills/wanted(/:skillId)`, `GET /api/users/:id` |
| **Matches** | `GET /api/matches`, `GET /api/matches/recommendations`, `GET /api/matches/:userId` |
| **Requests** | `GET /api/requests`, `POST /api/requests`, `PATCH /api/requests/:id/accept`, `PATCH /api/requests/:id/reject`, `PATCH /api/requests/:id/cancel` |
| **Connections** | `GET /api/connections`, `GET /api/connections/:id`, `PATCH /api/connections/:id/end` |
| **Chat** | `GET /api/conversations`, `POST /api/conversations`, `GET /api/messages/:conversationId`, `POST /api/messages/:conversationId` |
| **Sessions** | `GET /api/sessions`, `POST /api/sessions`, `PATCH /api/sessions/:id/accept`, `PATCH /api/sessions/:id/reschedule`, `PATCH /api/sessions/:id/complete`, `PATCH /api/sessions/:id/cancel` |
| **Reviews** | `POST /api/reviews`, `GET /api/reviews/me`, `GET /api/reviews/user/:userId` |
| **Notifications** | `GET /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read` |

**Socket.IO Events:** Authenticated via `handshake.auth.token`. Supports `presence:list`, `presence:update`, `conversation:join`, `conversation:leave`, `message:send`, `message:new`, `message:read`, `conversation:updated`, `typing:start`, `typing:stop`, `typing:update`, and `notification:new`.

---

## Testing

```bash
# Backend unit, security, matching, Socket.IO & workflow integration tests
cd server
npm test

# Frontend lint & production build
cd ../client
npm run lint
npm run build
```

---

## Deployment Guide (Vercel & Render)

### Backend on Render (`render.yaml`)
1. Connect the GitHub repository to Render and select the `render.yaml` blueprint (or configure **Root Directory:** `server`, **Build Command:** `npm install`, **Start Command:** `npm start`, **Health Check Path:** `/api/health`).
2. Add environment variables in Render Dashboard: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, and `CLIENT_URL=https://your-vercel-domain.vercel.app`.

### Frontend on Vercel (`client/vercel.json`)
1. Import the repository in Vercel with **Root Directory:** `client`, **Framework Preset:** `Vite`, **Build Command:** `npm run build`, **Output Directory:** `dist`.
2. Add environment variables:
   - `VITE_API_URL=https://your-render-service.onrender.com/api`
   - `VITE_SOCKET_URL=https://your-render-service.onrender.com`
3. [client/vercel.json](file:///c:/Users/Aditya/OneDrive/Desktop/Aditya/skillswap/client/vercel.json) handles SPA client-side route rewrites to `/index.html`.
4. Ensure `CLIENT_URL` on Render matches your exact Vercel origin (no trailing slash) so both CORS and Socket.IO work in production.
