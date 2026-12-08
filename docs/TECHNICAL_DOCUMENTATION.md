# SkillSwap — Technical Documentation (`v1.0.0`)

## 1. Project Objectives
SkillSwap was engineered to deliver a complete, portfolio-grade full-stack peer learning platform where learners and practitioners can discover complementary knowledge partners, coordinate structured skill exchanges, communicate in real time, schedule learning sessions, and establish verifiable peer credibility — all without paywalls or external tooling.

---

## 2. Functional & Non-Functional Requirements

### Functional Requirements
1. **Account & Security Lifecycle:** Registration with strong password enforcement, JWT login/logout, authenticated session rehydration (`/api/auth/me`), and current-password-verified password updates (`/api/auth/password`).
2. **Profile & Normalized Skill Management:** Onboarding flow, profile editing, public peer profiles, and full CRUD for `skillsOffered` and `skillsWanted` backed by normalized skill names and a shared category catalog.
3. **Explainable Matching & Exploration:** Bidirectional compatibility calculation separating mutual exchanges from one-way mentorship, alongside searchable/filterable paginated user exploration.
4. **Requests & Active Connections:** Duplicate-protected skill exchange request workflow (`Pending`, `Accepted`, `Rejected`, `Cancelled`) creating canonical active connections (`pairKey`) with controlled connection termination.
5. **Real-Time Collaboration:** Persistent 1-to-1 conversations gated to active connections, WebSocket messaging with REST persistence fallback, online presence, typing indicators, and read receipts.
6. **Sessions & Verified Reviews:** Multi-state learning session scheduling (`Proposed`, `Confirmed`, `Completed`, `Cancelled`), rescheduling, and post-completion 1–5 star ratings (`rating`, `teachingQuality`, `communication`) that recompute profile averages.
7. **Notifications:** Persistent notification records, real-time Socket.IO delivery, read/unread management, and idempotent 24-hour upcoming session reminders.

### Non-Functional Requirements
- **Security:** Cost-12 `bcryptjs` hashing, `select: false` password projection, strict `CLIENT_URL` CORS validation, HTTP security headers, fixed-window rate limiters, ReDoS regex escaping, and least-privilege production database access.
- **Performance:** Route-level `React.lazy` + `Suspense` code splitting (`dist/` per-page chunks), debounced frontend search inputs (`useDebouncedValue`), and compound MongoDB indexes across all 8 collections.
- **Accessibility & UX:** Light/Dark dual-theme support via RGB CSS tokens, anti-FOUC initialization, semantic buttons/labels, responsive desktop/tablet/mobile layouts, and dedicated loading/empty/error states.
- **Reliability:** Database-aware `/api/health` (`200` connected / `503` degraded) and graceful `SIGTERM`/`SIGINT` shutdown closing Socket.IO, HTTP server, and Mongoose connections cleanly.

---

## 3. Core Modules Breakdown

### Backend (`server/`)
- **Entry & Runtime:** `server.js` (env validation, Mongoose connect, HTTP + Socket.IO server boot, graceful shutdown) & `app.js` (Express 5 middleware, security headers, CORS, rate limiting, `/api/health`, 10 route mounts, `notFound`, `errorHandler`).
- **Config & Middleware:** `config/env.js`, `middleware/authMiddleware.js` (`protect`), `middleware/errorMiddleware.js`, `middleware/rateLimitMiddleware.js` (`authRateLimiter`, `apiRateLimiter`).
- **Domain Services (`server/services/`):**
  - `userService.js` — profile formatting, completeness calculation, offered/wanted CRUD.
  - `matchingService.js` — deduplication, bidirectional scoring, filtering, sorting.
  - `exploreService.js` — sanitized search/filter pagination with relationship status enrichment.
  - `requestService.js` — request creation rules, actor-enforced status transitions, connection creation.
  - `connectionService.js` — participant verification, exchanged skill summary formatting, end-connection workflow.
  - `chatService.js` — active-connection checks, message validation, unread counters.
  - `sessionService.js` — proposal validation (future date, 15–240m, safe URL), role-based transitions.
  - `reviewService.js` — completion check, duplicate `{ session, reviewer }` enforcement, aggregate stats.
  - `notificationService.js` — persistent notification creation, real-time room emission, deduplicated session reminders.
- **Real-Time Socket Layer:** `server/socket/socketHandler.js`.

### Frontend (`client/src/`)
- **Contexts & Hooks:** `AuthContext`, `SocketContext`, `NotificationContext`, `ThemeContext`, `ToastContext` and matching hooks (`useAuth`, `useSocket`, `useNotifications`, `useTheme`, `useToast`, `useDebouncedValue`).
- **Routing & Shell:** `App.jsx` (lazy-loaded public/protected routes), `ProtectedRoute.jsx`, `AppLayout.jsx` (grouped sidebar navigation, frosted glass notification & user popovers, mobile drawer, `ThemeToggle`).
- **Pages (19):** `Home`, `About`, `HowItWorks`, `Login`, `Register`, `Onboarding`, `Dashboard`, `Profile`, `EditProfile`, `PublicProfile`, `Explore`, `Matches`, `Requests`, `Connections`, `Messages`, `Sessions`, `Notifications`, `Settings`, `NotFound`.

---

## 4. Database Design (`server/models/`)
- **`User`:** Identity, hashed password (`select: false`), bio/location/availability/experience, embedded `skillsOffered` & `skillsWanted` subdocuments normalized via pre-validate hook, and aggregated `averageRating`, `reviewCount`, `completedSessions`. Indexed on `email` (unique), `name`, `"skillsOffered.normalizedName"`, `"skillsWanted.normalizedName"`, `"skillsOffered.category"`.
- **`SkillExchangeRequest`:** `sender`, `receiver`, skill snapshots, note, `status` (`Pending`, `Accepted`, `Rejected`, `Cancelled`), plus partial unique index on `{ sender: 1, receiver: 1 }` where `status: "Pending"`.
- **`Connection`:** Canonical `pairKey` (sorted IDs, unique), 2 `users`, `request` ref, `exchangedSkills`, `status` (`Active`, `Ended`).
- **`Conversation` & `Message`:** Unique `pairKey` backing `participants`, `lastMessage` snapshot, and indexed `Message` chronology (`{ conversation: 1, createdAt: 1 }`) with `readBy` user ID array.
- **`Session`:** `connection`, `participants`, `proposer`, `mentor`, `learner`, `title`, `skill`, `scheduledAt`, `timezone`, `durationMinutes` (`15–240`), `meetingLink`, `status` (`Proposed`, `Confirmed`, `Completed`, `Cancelled`).
- **`Review`:** `session`, `reviewer`, `reviewedUser`, `rating`, `teachingQuality`, `communication` (`1–5`), `comment`, enforced unique on `{ session: 1, reviewer: 1 }`.
- **`Notification`:** `recipient`, `actor`, `type` (10 enum values), `title`, `message`, `link`, `resourceId`, `read`, `readAt`.

---

## 5. API Architecture
All authenticated endpoints require `Authorization: Bearer <token>`.

- **System & Auth:** `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `PUT /api/auth/password`.
- **Users & Skills:** `GET /api/users/skills/catalog`, `GET /api/users/explore`, `GET|PUT /api/users/profile`, `GET /api/users/:id`, `POST|PUT|DELETE /api/users/skills/offered(/:skillId)`, `POST|PUT|DELETE /api/users/skills/wanted(/:skillId)`.
- **Matches & Exchange:** `GET /api/matches`, `GET /api/matches/recommendations`, `GET /api/matches/:userId`, `GET|POST /api/requests`, `PATCH /api/requests/:id/{accept,reject,cancel}`, `GET /api/connections`, `GET /api/connections/:id`, `PATCH /api/connections/:id/end`.
- **Chat, Sessions, Reviews & Notifications:** `GET|POST /api/conversations`, `GET|POST /api/messages/:conversationId`, `GET|POST /api/sessions`, `PATCH /api/sessions/:id/{accept,reschedule,complete,cancel}`, `POST /api/reviews`, `GET /api/reviews/me`, `GET /api/reviews/user/:userId`, `GET /api/notifications`, `PATCH /api/notifications/{read-all,:id/read}`.
- **Socket.IO Events:** `presence:list`, `presence:update`, `conversation:join`, `conversation:leave`, `message:send`, `message:new`, `conversation:updated`, `message:read`, `typing:start`, `typing:stop`, `typing:update`, `notification:new`.

---

## 6. Matching Algorithm
`evaluateUserMatch` in `server/services/matchingService.js` deduplicates `skillsOffered` and `skillsWanted` into `Map` instances keyed by `normalizedName` before computing directional intersections (`skillsTheyCanTeachMe` and `skillsICanTeachThem`). Mutual matches (both intersections non-empty) compute the arithmetic mean of `learningCompatibility` and `teachingCompatibility`; one-directional matches are classified separately (`mentorship_for_me` / `i_can_mentor`) and ranked beneath mutual swaps.

---

## 7. Security Practices
- **Credential & Repo Hygiene:** Secrets kept out of Git via `.gitignore`; historical `server/.env` and `server/node_modules/` purged via `git-filter-repo`, historical credentials rotated, and least-privilege MongoDB Atlas users separated (`readWrite@skillswap_prod` vs `readWrite@test`).
- **Middleware Guards:** `authRateLimiter` (`20` / `15m`), `apiRateLimiter` (`180` / `1m`), strict `CLIENT_URL` origin check on both Express CORS and Socket.IO CORS, `trust proxy` enabled for reverse-proxy IP accuracy, sanitized URL/regex validators, and `AppError` stack masking in production.

---

## 8. Testing & Validation
- **Backend Automated Tests (`cd server && npm test`):** **34/34 passing** across 8 suites (`auth`, `profile`, `matching`, `exploreAndRequests`, `connectionsAndChat`, `sessionsAndReviews`, `notifications`, `integrationWorkflow`).
- **Frontend Lint & Build:** ESLint (`0` errors/warnings) and Vite build (`2377` modules) verified clean.
- **Production Integration & Manual E2E (Phase 14 & Phase 15):** Verified live `/api/health` (`200`), CORS preflight (`204`), disallowed origin block (`403`), unauthenticated API rejection (`401`), Vercel SPA fallback (`200`), zero secrets in bundle, WSS auth enforcement (`Authentication required`), and **`30/30` manual end-to-end test cases passed** across two live accounts.

---

## 9. Deployment Strategy
- **Vercel Hobby:** Frontend SPA deployed from `main` (`client/` root, `client/vercel.json` rewrites) pointing to Render HTTPS/WSS URLs.
- **Render Free (Singapore):** Backend API & Socket.IO deployed from `main` (`server/` root, `npm ci` / `npm start`, `healthCheckPath: /api/health`).
- **MongoDB Atlas M0 (AWS Mumbai):** Isolated `skillswap_prod` database restricted to Render Singapore outbound CIDR ranges + admin IP (no `0.0.0.0/0`).

---

## 10. Challenges Encountered & Solutions Implemented
1. **Tailwind Dev Caching & Visual Contrast:** Resolved stale PostCSS config caching via explicit resolved config paths in `client/postcss.config.js` + `vite.config.js` watcher, standardized RGB CSS theme variables, and introduced frosted `.glass-popover` overlays to keep dropdowns legible over dense content.
2. **Database Health Check Accuracy:** Updated `GET /api/health` to return HTTP `503` (`status: "degraded"`, `database: "disconnected"`) when Mongoose is disconnected so hosting health checks detect real DB outages.
3. **Clean Portfolio Git History:** Isolated and rewrote pre-hardening commits with `git-filter-repo` in a fresh mirror clone, synchronized via `--atomic --force-with-lease`, and verified `0` leaked secret artifacts.
4. **Render Cross-Origin Integration & Cold Starts:** Aligned exact `CLIENT_URL` (no trailing slash) on both Express CORS and Socket.IO, and restricted Atlas Network Access to Render's Singapore outbound CIDRs.

---

## 11. Future Scope
- Live WebRTC video rooms integrated into scheduled sessions
- Calendar invite exports (`.ics` / Google Calendar)
- Skill assessments / verified project endorsements
- Transactional email notifications and password recovery
- GitHub Actions CI workflow for automated PR checks
