# JobTrack-MERN

A full-stack **MERN** (MongoDB, Express, React, Node.js) job application tracking system built to help job seekers and internship applicants manage applications, track interview progress, and analyze search metrics in one place.


## 1. Project Description & Features

### Problem Statement
Job seekers and students applying across multiple job portals often rely on scattered spreadsheets, notes, or emails to remember where they applied, what salary was listed, which stage each role is in, and when to follow up.

**JobTrack-MERN** solves this by providing a single, structured dashboard backed by MongoDB for logging, filtering, updating, and analyzing every job application from submission to offer.

### Core Features
- **Full CRUD Management** — Create, inspect full details, edit (partial or full), quick-update stage/status, and delete job applications with confirmation modals.
- **Status Pipeline Tracking** — Track applications across four stages: `Applied`, `Interview`, `Selected`, and `Rejected`.
- **Search, Filter, Sort & Pagination** — Regex-safe search across company, role, location, and job link (with debounced input), status filter cards/dropdown, 7 sort modes, and server-side pagination.
- **Analytics Dashboard** — Real-time MongoDB aggregation metrics:
  - Total applications & per-stage breakdown bar
  - Response rate, interview rate, and offer rate
  - Salary insights (average, minimum, maximum)
  - Monthly application trend bar chart (last 6 months)
- **Productivity & UX**
  - Switchable **Table** and **Card** views (persisted in `localStorage`)
  - **Application Details Modal** with notes, copy-link button, external job link, and `createdAt`/`updatedAt` timestamps
  - **CSV Export** of visible applications
  - **Light / Dark Theme** toggle (persisted in `localStorage`)
  - **Keyboard Shortcuts**: `/` (focus search), `N` (new application), `Esc` (close modal)
- **Input Validation & Error Handling** — Client-side form validation plus Joi server-side schemas, ObjectId validation, Helmet headers, configurable CORS, and centralized error handling.
- **Sample Data Seeder** — One-command seed script (`npm run seed`) loading 12 realistic applications across 6 months.

---

## 2. Technologies Used & Application Architecture

### Tech Stack
| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, Context API + `useReducer`, custom hooks, `lucide-react`, CSS custom properties |
| **Backend** | Node.js, Express 5, Joi validation, Helmet, CORS, `dotenv` |
| **Database** | MongoDB, Mongoose 9 (schema validation, timestamps, compound indexes, aggregation pipelines) |
| **Testing** | Node.js built-in test runner (`node:test`), `node:assert/strict`, Supertest |
| **Tooling** | Root concurrent launcher (`scripts/dev.js`), Vite `/api` dev proxy, Git |

### Architecture Diagram

```mermaid
flowchart LR
    UI["React 19 + Vite Client\n(Context API + Hooks)"] -->|REST via /api proxy| API["Express 5 Server\n(Helmet + CORS + Joi)"]
    API --> CTRL["Controllers & Global Error Handler"]
    CTRL --> DB[("MongoDB + Mongoose\n(Indexes + Aggregations)")]
```

### Folder Structure

```text
JobTrack-MERN/
├── package.json                  # Root scripts (dev, seed, build, test)
├── scripts/dev.js                # Zero-dependency launcher for server + client
├── server/
│   ├── src/
│   │   ├── config/mongo.js       # MongoDB connection helper
│   │   ├── models/Application.js # Mongoose schema, enums & indexes
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applicationRoutes.js
│   │   ├── middleware/
│   │   │   ├── validation.js     # Joi schemas + ObjectId validator
│   │   │   ├── notFound.js       # 404 handler
│   │   │   └── errorHandler.js   # Centralized error responses
│   │   ├── seed.js               # Sample data seeder (--reset supported)
│   │   └── server.js             # Express app & health/overview routes
│   ├── tests/applications.test.js
│   └── .env.example
└── client/
    ├── src/
    │   ├── components/           # Header, StatsCards, Analytics, FilterBar, Table, Cards, Modals, Toasts
    │   ├── context/ApplicationContext.jsx
    │   ├── hooks/                # useApplications, useDebounce
    │   ├── pages/Dashboard.jsx
    │   ├── services/api.js       # Centralized REST client
    │   ├── utils/formatters.js   # Salary/date formatting & CSV export
    │   ├── App.jsx
    │   ├── index.css             # Design tokens, light/dark themes, responsive layout
    │   └── main.jsx
    ├── vite.config.js            # /api proxy to localhost:5000
    └── .env.example
```

### REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API overview and available endpoints |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/applications` | Paginated list (`search`, `status`, `sort`, `page`, `limit`) |
| `GET` | `/api/applications/stats/summary` | Status counts, rates, salary stats, and monthly trend |
| `GET` | `/api/applications/:id` | Fetch single application by ID |
| `POST` | `/api/applications` | Create application (Joi validated) |
| `PUT` | `/api/applications/:id` | Update application (supports partial payloads) |
| `PATCH` | `/api/applications/:id/status` | Quick status transition |
| `DELETE` | `/api/applications/:id` | Delete application |

---

## 3. Installation & Execution Instructions

### Prerequisites
- Node.js (v18+ recommended; verified on v24.14.0)
- MongoDB (local service on `127.0.0.1:27017` or MongoDB Atlas connection string)

### Step 1: Configure Environment
```bash
copy server\.env.example server\.env   # Windows CMD (use `cp` on macOS/Linux)
```

| Variable | File | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | `server/.env` | `mongodb://127.0.0.1:27017/jobtrack` | Local MongoDB or Atlas URI |
| `PORT` | `server/.env` | `5000` | Backend HTTP port |
| `CLIENT_URL` | `server/.env` | `http://localhost:5173` | Allowed CORS origin |
| `VITE_API_URL` | `client/.env` | `/api` | Optional API base URL for production |

### Step 2: Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### Step 3: Seed Sample Data (Optional)
```bash
npm run seed                         # Inserts 12 sample applications if DB is empty
npm --prefix server run seed:reset   # Clears and re-seeds sample applications
```

### Step 4: Run the Application
From the project root:
```bash
npm run dev
```
- **Backend API:** `http://localhost:5000`
- **Frontend Dashboard:** `http://localhost:5173`

Or run separately:
```bash
npm run dev:server
npm run dev:client
```

> **Windows PowerShell tip:** If `npm.ps1` is blocked by execution policy, use `npm.cmd run dev` instead.

### Step 5: Run Tests & Production Build
```bash
npm test        # Runs 13 backend API tests
npm run build   # Builds production bundle into client/dist
```

---

## 4. Screenshots & Demonstration

- **Dashboard (Light Mode):** `docs/screenshots/dashboard-light.png`
- <img width="1257" height="818" alt="dashboard-light" src="https://github.com/user-attachments/assets/0bdde573-198a-4543-85d8-68914d399b29" />

- **Dashboard (Dark Mode) & Analytics:** `docs/screenshots/dashboard-dark.png`
- <img width="1911" height="958" alt="dashboard-dark" src="https://github.com/user-attachments/assets/0c23c0af-2823-4d00-9bda-da1e2b75bb49" />

- **Add / Edit Application Modal:** `docs/screenshots/add-modal.png`
- <img width="1917" height="962" alt="add-modal" src="https://github.com/user-attachments/assets/78a0342c-8c23-4af9-b228-f6752e4426cb" />

- **Application Details Modal:** `docs/screenshots/detail-modal.png`
- <img width="1917" height="957" alt="detail-modal" src="https://github.com/user-attachments/assets/5df1fea5-f231-462d-9e87-234896aaa2d8" />



## 5. Testing & Known Limitations

### Automated Verification
- **Backend API tests (`npm test`)** — **13/13 passing** in [server/tests/applications.test.js](server/tests/applications.test.js):
  - API overview (`GET /`), health check (`GET /api/health`), and 404 handling
  - Paginated list with special-character regex escaping (e.g., `C++`)
  - Stats summary aggregation (status counts, response/interview/offer rates, salary stats, monthly trend)
  - Invalid `ObjectId` rejection (`400`) and missing record handling (`404`)
  - `POST` validation (missing fields, negative salary, invalid URL) and valid creation
  - Partial `PUT` updates and empty-payload rejection
  - `PATCH /:id/status` validation and update
  - `DELETE` success and malformed JSON (`400`) handling
- **Frontend production build (`npm run build`)** — Builds cleanly with Vite (`client/dist`).

### Bugs Identified & Fixed During Development
- Fixed broken relative imports (`./src/...` → `./...`) inside `server/src/server.js`.
- Moved `/stats/summary` route ahead of `/:id` in `applicationRoutes.js`.
- Escaped regex metacharacters in search queries so inputs like `C++` do not fail.
- Split Joi validation into `validateCreate`, `validateUpdate`, and `validateStatus` so partial updates and quick status changes work.
- Fixed invalid `ObjectId` returning `500` instead of `400` via `validateObjectId` and `CastError` handling.
- Removed a duplicate refetch in `ApplicationContext.jsx` when creating an application from page > 1.
- Added a root `package.json` and `scripts/dev.js` launcher to fix `npm run dev` `ENOENT` at the repository root.

### Known Limitations
- **No user authentication yet** — The app currently operates as a single-user personal workspace (JWT auth and per-user ownership are planned next enhancements).
- **Mocked database in automated tests** — `applications.test.js` stubs Mongoose model calls so tests run quickly without a live MongoDB service; a live end-to-end check against local MongoDB or Atlas is recommended after setup.
- **CSV export scope** — Exports the currently loaded/filtered page of applications rather than streaming the entire collection.
- **Single currency display** — Salary values are formatted in USD (`$`) by default.

---

## 6. Code0 Usage Experience

This project was planned and structured using **Code0** (plan `6b290bdb1b66acaa64d003d4`, tracked in [.code0/tasks/6b290bdb1b66acaa64d003d4.md](.code0/tasks/6b290bdb1b66acaa64d003d4.md)) to break the MERN build into 10 ordered milestones.

### Specific Development Activities
1. **Architecture Planning & Task Breakdown** — Used Code0 to define the maintainable folder structure (`server/` and `client/` separation) and generate a 10-step implementation checklist covering DB setup, model design, CRUD APIs, validation/error handling, React state, forms, dashboard, and UI polish.
2. **Backend Scaffolding & Initial Route Wiring** — Started with Code0-generated tasks 1–3 (`server/package.json`, `.env.example`, MongoDB connection in `mongo.js`, `Application` Mongoose schema, and initial `applicationRoutes.js`), giving a working baseline quickly.
3. **Code Review & Bug Fixing** — Reviewing the generated starter code uncovered concrete issues (relative import paths in `server.js`, route ordering, missing partial-update validation, and unescaped search regex), which were systematically fixed and covered by automated tests.
4. **Feature Expansion & End-to-End Completion** — Built out the remaining tasks (4–10) cleanly on top of the Code0 plan: global error handler, `PATCH` status route, MongoDB aggregation analytics, sample seeder, React Context/hooks, modals, CSV export, dark mode, and keyboard shortcuts.
5. **Verification & Documentation** — Ran automated API tests (`13/13` passing), verified the Vite production build, added a root `npm run dev` launcher for easy execution, and documented architecture, setup, limitations, and testing clearly.
