# SkillSwap — Technical Architecture & Diagrams

This document provides the verified architectural blueprints for **SkillSwap v1.0.0**, derived directly from the implemented React 19 SPA, Express 5 + Socket.IO backend, and Mongoose 9 schemas.

---

## 1. Overall System Architecture

```mermaid
flowchart TB
  subgraph ClientLayer["Frontend SPA (client/ - React 19 + Vite 8 + Tailwind CSS 3)"]
    Pages["19 Lazy-Loaded Pages & AppLayout"]
    Contexts["AuthContext · SocketContext · NotificationContext · ThemeContext · ToastContext"]
    ApiClient["Axios HTTP Client (services/api.js)"]
    SocketClient["Socket.IO Client (WSS / Polling)"]
    Pages --> Contexts
    Contexts --> ApiClient
    Contexts --> SocketClient
  end

  subgraph ServerLayer["Backend API & Realtime Server (server/ - Node >=20 + Express 5)"]
    SecurityMW["Security Headers · Exact CORS · authRateLimiter · apiRateLimiter"]
    Routes["10 REST Route Modules (/api/*) + /api/health"]
    AuthMW["protect JWT Middleware & io.use() Handshake Auth"]
    Services["Domain Services (Matching, Explore, Requests, Connections, Chat, Sessions, Reviews, Notifications)"]
    SocketHub["Socket.IO Handler (Presence, Rooms, Typing, Read Receipts, Alerts)"]
    SecurityMW --> Routes --> AuthMW --> Services
    SocketHub --> Services
  end

  subgraph DataLayer["Database (MongoDB Atlas M0 - skillswap_prod)"]
    Models[("8 Mongoose Collections: User, SkillExchangeRequest, Connection, Conversation, Message, Session, Review, Notification")]
  end

  ApiClient -- "HTTPS JSON + JWT Bearer" --> SecurityMW
  SocketClient <-- "WSS Socket.IO + JWT Auth Token" --> SocketHub
  Services --> Models
```

---

## 2. Frontend, Backend & Database Communication

```mermaid
sequenceDiagram
  autonumber
  actor User as Browser User
  participant SPA as React SPA (Axios + Socket.IO)
  participant MW as Express Security & Auth Middleware
  participant Svc as Domain Controller & Service
  participant DB as MongoDB Atlas (Mongoose)

  User->>SPA: Trigger action (e.g., load matches / submit form)
  SPA->>MW: HTTPS Request (Origin + Authorization: Bearer JWT)
  MW->>MW: Verify CORS origin, rate limit & jwt.verify()
  MW->>DB: User.findById(decoded.id).select("-password")
  DB-->>MW: Authenticated user document
  MW->>Svc: Forward req.user + sanitized payload
  Svc->>DB: Indexed query / atomic write
  DB-->>Svc: Persisted document(s)
  Svc-->>SPA: JSON Response (HTTP 200/201 or structured AppError)
  opt Side-effect notification
    Svc->>DB: Create Notification document
    Svc-->>SPA: Emit notification:new via Socket.IO room user:<id>
  end
```

---

## 3. Authentication & Authorization Flow

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant UI as Login / Register Page (AuthContext)
  participant API as /api/auth + authRateLimiter (20/15m)
  participant DB as User Collection (select: false password)
  participant Guard as ProtectedRoute & protect Middleware

  U->>UI: Submit email & password
  UI->>API: POST /api/auth/register or /api/auth/login
  API->>API: Validate fields, normalize email, escape regex
  API->>DB: Query user (+password) or create hashed user (bcryptjs cost 12)
  DB-->>API: User record
  API-->>UI: Signed JWT (JWT_EXPIRES_IN=1d) + sanitized user object
  UI->>UI: Persist JWT in localStorage & set AuthContext
  U->>Guard: Access protected route (/dashboard, /matches, etc.)
  Guard->>API: GET /api/auth/me (Bearer JWT)
  API->>API: jwt.verify(token, JWT_SECRET) & verify user still exists
  API-->>Guard: HTTP 200 user profile (or 401 -> redirect /login)
```

---

## 4. Skill Matching Workflow

```mermaid
flowchart TD
  Start["GET /api/matches (authenticated user)"] --> Fetch["Load currentUser & candidate users (excluding self)"]
  Fetch --> Conn["Lookup active Connections & pairKeys"]
  Conn --> Dedup["buildUniqueSkillMap(): key by normalizedName (prevents score inflation)"]
  Dedup --> Intersect["Compute bidirectional sets: skillsTheyCanTeachMe & skillsICanTeachThem"]
  Intersect --> Calc["learningCompatibility = round(|theyTeachMe| / |myWanted| * 100)<br/>teachingCompatibility = round(|iTeachThem| / |theirWanted| * 100)"]
  Calc --> Classify{"Both directional sets >= 1?"}
  Classify -- "Yes" --> Mutual["matchType = 'mutual'<br/>score = round((learning + teaching) / 2)"]
  Classify -- "Only they teach me" --> MentorMe["matchType = 'mentorship_for_me'<br/>score = learningCompatibility"]
  Classify -- "Only I teach them" --> ICantMentor["matchType = 'i_can_mentor'<br/>score = teachingCompatibility"]
  Classify -- "Neither" --> None["matchType = 'none' (filtered out)"]
  Mutual --> FilterSort["Apply category/search/minScore/type filters & sort"]
  MentorMe --> FilterSort
  ICantMentor --> FilterSort
  FilterSort --> Return["Return explainable match cards + compatibility breakdowns"]
```

---

## 5. Skill Exchange Request & Connection Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Pending: POST /api/requests (validates non-self, no active Connection, no concurrent Pending)
  Pending --> Accepted: PATCH /api/requests/:id/accept (receiver only)
  Pending --> Rejected: PATCH /api/requests/:id/reject (receiver only)
  Pending --> Cancelled: PATCH /api/requests/:id/cancel (sender only)
  Rejected --> [*]
  Cancelled --> [*]

  state Accepted {
    [*] --> ActiveConnection: Upsert Connection (pairKey sorted userA_userB, status Active)
    ActiveConnection --> ConversationReady: Ensure Conversation linked to pairKey
  }

  Accepted --> Ended: PATCH /api/connections/:id/end (either participant via ConfirmationDialog)
  Ended --> [*]: Blocks new chat messages & new session proposals until reconnected
```

---

## 6. Real-Time Messaging Architecture

```mermaid
sequenceDiagram
  autonumber
  participant C1 as Sender Client (User A)
  participant IO as Socket.IO Server (socketHandler.js)
  participant DB as MongoDB Atlas
  participant C2 as Recipient Client (User B)

  C1->>IO: Connect with handshake.auth.token (JWT)
  IO->>IO: jwt.verify() & User lookup
  IO->>IO: Join room user:<A_id> & broadcast presence:update (online: true)
  C1->>IO: emit("conversation:join", conversationId)
  IO->>DB: Assert User A is participant of Conversation
  IO-->>C1: Join room conv:<conversationId>

  C1->>IO: emit("typing:start", { conversationId })
  IO-->>C2: broadcast typing:update (isTyping: true) to conv room

  C1->>IO: emit("message:send", { conversationId, content }, ack)
  IO->>DB: Verify Connection(pairKey, status: "Active") exists
  IO->>DB: Save Message & update Conversation.lastMessage / lastMessageAt
  IO-->>C1: ack({ ok: true, message })
  IO-->>C2: emit("message:new") to conv:<id> & emit("conversation:updated") to user:<B_id>
  IO->>DB: Persist Notification(type: "new_message")
  IO-->>C2: emit("notification:new") to user:<B_id>

  C2->>IO: emit("message:read", { conversationId })
  IO->>DB: Message.updateMany($addToSet: readBy User B)
  IO-->>C1: emit("message:read", { readerId: User B })
```

---

## 7. Learning Session Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Proposed: POST /api/sessions (active Connection participant; future date; 15-240 min)
  Proposed --> Confirmed: PATCH /api/sessions/:id/accept (non-proposer participant)
  Proposed --> Proposed: PATCH /api/sessions/:id/reschedule (resets confirmation to new proposer)
  Proposed --> Cancelled: PATCH /api/sessions/:id/cancel (either participant)

  Confirmed --> Proposed: PATCH /api/sessions/:id/reschedule (updates time/link, awaits peer confirm)
  Confirmed --> Completed: PATCH /api/sessions/:id/complete (either participant)
  Confirmed --> Cancelled: PATCH /api/sessions/:id/cancel (either participant)

  Completed --> [*]: Unlocks POST /api/reviews (1-5 ratings; unique per session + reviewer; updates User stats)
  Cancelled --> [*]
```

---

## 8. Database Entity Relationships

```mermaid
erDiagram
  USER {
    ObjectId _id PK
    string name
    string email UK
    string password
    string bio
    string location
    string availability
    string experienceLevel
    array skillsOffered
    array skillsWanted
    number averageRating
    number reviewCount
    number completedSessions
    boolean profileCompleted
  }

  SKILL_EXCHANGE_REQUEST {
    ObjectId _id PK
    ObjectId sender FK
    ObjectId receiver FK
    object offeredSkill
    object requestedSkill
    string message
    string status
    date respondedAt
  }

  CONNECTION {
    ObjectId _id PK
    array users FK
    string pairKey UK
    ObjectId request FK
    array exchangedSkills
    string status
    date connectedAt
    date endedAt
  }

  CONVERSATION {
    ObjectId _id PK
    array participants FK
    string pairKey UK
    ObjectId connection FK
    object lastMessage
    date lastMessageAt
  }

  MESSAGE {
    ObjectId _id PK
    ObjectId conversation FK
    ObjectId sender FK
    string content
    array readBy FK
    date createdAt
  }

  SESSION {
    ObjectId _id PK
    ObjectId connection FK
    array participants FK
    ObjectId proposer FK
    ObjectId mentor FK
    ObjectId learner FK
    string title
    string skill
    date scheduledAt
    number durationMinutes
    string meetingLink
    string status
  }

  REVIEW {
    ObjectId _id PK
    ObjectId session FK
    ObjectId reviewer FK
    ObjectId reviewedUser FK
    string skill
    number rating
    number teachingQuality
    number communication
    string comment
  }

  NOTIFICATION {
    ObjectId _id PK
    ObjectId recipient FK
    ObjectId actor FK
    string type
    string title
    string message
    string link
    string resourceId
    boolean read
  }

  USER ||--o{ SKILL_EXCHANGE_REQUEST : "sends / receives"
  SKILL_EXCHANGE_REQUEST o|--o| CONNECTION : "creates on accept"
  USER ||--o{ CONNECTION : "participates"
  CONNECTION ||--o| CONVERSATION : "backs chat"
  CONVERSATION ||--o{ MESSAGE : "contains"
  CONNECTION ||--o{ SESSION : "schedules"
  SESSION ||--o{ REVIEW : "unlocks (unique session+reviewer)"
  USER ||--o{ NOTIFICATION : "receives"
```

---

## 9. Production Deployment Architecture

```mermaid
flowchart LR
  GitHub["GitHub (ADITYA1143/skillswap - main @ v1.0.0)"]
  Vercel["Vercel Hobby Free<br/>https://skillswap-orcin-omega.vercel.app<br/>(client/ Vite dist + vercel.json SPA rewrites)"]
  Render["Render Free Web Service (Singapore)<br/>https://skillswap-api-8cnc.onrender.com<br/>(server/ npm ci + npm start + /api/health)"]
  Atlas[("MongoDB Atlas M0 Free (AWS Mumbai ap-south-1)<br/>Cluster0 -> DB: skillswap_prod<br/>User: skillswap_prod_app (readWrite@skillswap_prod)")]

  GitHub -- "Deploys client/" --> Vercel
  GitHub -- "Deploys server/" --> Render
  Vercel -- "HTTPS API (VITE_API_URL)<br/>WSS Socket.IO (VITE_SOCKET_URL)" --> Render
  Render -- "CORS Allowlist (CLIENT_URL)" --> Vercel
  Render -- "TLS mongodb+srv:// (Render Singapore Outbound CIDRs)" --> Atlas
```
