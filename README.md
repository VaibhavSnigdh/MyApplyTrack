# ApplyTrack — Job Application Tracker

ApplyTrack is a full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) web application designed to help job seekers organize and track their job applications, companies, target roles, interview stages, and notes from a clean SaaS-style dashboard.

---

## Features

- **Dashboard Statistics**: Summary counts for **Total Applications**, **Applied**, **Interview**, **Selected**, and **Rejected** aggregated from MongoDB via `$group`.
- **Full CRUD Application Management**:
  - **Add** new job applications with company name, job title, location, job type, job URL, applied date, status, and notes.
  - **View** applications in a responsive table and inspect full details in a dedicated modal.
  - **Edit** any application via modal or update status inline directly from the table.
  - **Delete** applications with a confirmation dialog to prevent accidental removal.
- **Search & Status Filtering**:
  - Debounced search across **company name** and **job title**.
  - Filter by application status (`All`, `Applied`, `Interview`, `Selected`, `Rejected`) via the filter bar, sidebar navigation, or clickable dashboard summary cards.
- **Responsive SaaS UI**:
  - Collapsible mobile navigation drawer and desktop sidebar.
  - Loading skeletons, inline validation feedback, empty states, and retryable error states.
- **REST API with Validation & Error Handling**:
  - Input validation middleware, ObjectId validation, regex-safe search escaping, centralized error handling, proper HTTP status codes, and configurable CORS.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Axios, Lucide React |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Testing** | Node.js built-in Test Runner (`node:test`) & `node:assert` |

---

## Architecture

```text
ApplyTrack/
├── client/                     # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── api/                # Axios instance & application API service
│   │   ├── components/         # Sidebar, StatsCards, FilterBar, Table, Modals
│   │   ├── constants/          # Statuses, job types, badge styles, date helpers
│   │   ├── App.jsx             # Main dashboard state & orchestration
│   │   └── main.jsx            # React entry point
│   ├── vite.config.js          # Dev server (port 5173) & /api proxy to backend
│   └── tailwind.config.js
├── server/                     # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB Atlas connection manager
│   │   ├── controllers/        # CRUD & aggregation controllers
│   │   ├── middleware/         # Request validation & centralized error handler
│   │   ├── models/             # Mongoose Application schema
│   │   ├── routes/             # Express REST endpoints (/api/applications)
│   │   ├── utils/              # Custom AppError class
│   │   ├── app.js              # Express app & CORS setup
│   │   └── server.js           # Environment loading & HTTP server startup
│   ├── tests/                  # Automated mocked REST API & schema unit tests
│   └── .env.example            # Backend environment variable template
├── docs/
│   └── screenshots/            # Application UI screenshots
├── .env.example                # Root environment variable template
├── .gitignore
└── README.md
```

### REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server and database connectivity status |
| `GET` | `/api/applications` | List applications (supports `?search=` and `?status=`) |
| `GET` | `/api/applications/stats` | Aggregated counts by application status |
| `GET` | `/api/applications/:id` | Get single application by ID |
| `POST` | `/api/applications` | Create a new job application |
| `PUT` | `/api/applications/:id` | Update an existing job application |
| `PATCH` | `/api/applications/:id` | Partially update an existing job application |
| `DELETE` | `/api/applications/:id` | Delete a job application |

---

## Setup Instructions

### Prerequisites

- **Node.js** v18+
- **npm** v9+
- A **MongoDB Atlas** cluster and connection string

### 1. Configure Environment Variables

The backend (`server/src/server.js`) checks `ApplyTrack/server/.env` first and falls back to `ApplyTrack/.env`.

Create `server/.env` from `server/.env.example` (or copy the root `.env.example` to `.env`):

```powershell
Copy-Item server\.env.example server\.env
```

Update `server/.env` with your MongoDB Atlas credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/applytrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

**Frontend API URL (`client/`):**
- In local development (`npm run dev` inside `client/`), Vite proxies `/api` requests to `http://localhost:5000` (configured in `client/vite.config.js`), so no `client/.env` file is required.
- If deploying the frontend separately from the backend, set `VITE_API_BASE_URL` (e.g. `https://your-api-domain.com/api`) in `client/.env`.

> **Security Note:** Never commit `.env`, `server/.env`, or `client/.env` to version control. `.gitignore` excludes all `.env` files while keeping `.env.example` templates tracked.

### 2. Install Dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

---

## Run Commands

Start the backend server (from `ApplyTrack/server`):

```bash
npm run dev
```

*(For production mode without file watching, run `npm start`.)*

Start the frontend development server (from `ApplyTrack/client` in a separate terminal):

```bash
npm run dev
```

Open the application in your browser at:

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000/api`

For a production frontend build (from `ApplyTrack/client`):

```bash
npm run build
```

---

## Testing Instructions

### 1. Mocked Automated Backend Tests (`server/`)

The automated test suite in `server/tests/application.test.js` uses Node's built-in test runner (`node:test`) with **mocked Mongoose model methods** (`mock.method` on `Application.create`, `find`, `aggregate`, `findById`, `findByIdAndUpdate`, and `findByIdAndDelete`). This allows deterministic testing of Express routing, input validation, regex escaping, error handling, HTTP status codes, and synchronous Mongoose schema validation (`validateSync`) without connecting to a live MongoDB database.

```bash
cd server
npm test
```

Test cases covered:
- `GET /api/health` returns `200 OK`
- `POST /api/applications` creates valid applications (`201`) and rejects missing required fields or non-HTTP(S) URLs (`400`)
- `GET /api/applications` builds search/status filters (safely escaping regex characters such as `C++`) and rejects invalid status filters (`400`)
- `GET /api/applications/stats` aggregates status counts accurately
- `GET /api/applications/:id` validates ObjectIds (`400`) and returns `404` when not found
- `PUT /api/applications/:id` updates records (`200`) and rejects empty payloads (`400`)
- `DELETE /api/applications/:id` deletes records (`200`) and returns `404` when not found
- Unknown routes return `404`
- Mongoose `Application` schema enforces required fields, enums, and defaults

### 2. Frontend Production Build Check (`client/`)

Verify that React, Axios, and Tailwind CSS compile without bundler errors:

```bash
cd client
npm run build
```

### 3. Real MongoDB Atlas Integration Testing (Manual)

Automated tests above do **not** hit a live MongoDB Atlas cluster. To verify real Atlas connectivity, CRUD persistence, and restart durability yourself:

1. Configure a valid `MONGODB_URI` in `server/.env`.
2. Start the backend (`cd server && npm run dev`) and frontend (`cd client && npm run dev`).
3. Confirm `GET http://localhost:5000/api/health` returns `{"success":true,"status":"ok","database":"connected"}`.
4. Open `http://localhost:5173` and create, search, filter, edit, change status inline, view details, and delete an application.
5. Restart the backend (`Ctrl+C`, then `npm run dev`) and refresh `http://localhost:5173` to confirm records persist in your `applytrack` Atlas database.

---

## Screenshots

### 1. Dashboard Overview
![ApplyTrack Dashboard Overview](docs/screenshots/01-dashboard-overview.png)

### 2. Add New Job Application Modal
![ApplyTrack Add New Job Application Modal](docs/screenshots/02-add-application-modal.png)

### 3. Edit Job Application Modal
![ApplyTrack Edit Job Application Modal](docs/screenshots/03-edit-application-modal.png)

### 4. Application Details Modal
![ApplyTrack Application Details Modal](docs/screenshots/04-application-details-modal.png)

### 5. Status Filter View
![ApplyTrack Status Filter View](docs/screenshots/05-status-filter-view.png)

---

## Limitations

- **Single-User Workspace**: No user authentication or multi-tenant accounts are included in this MVP.
- **No Server-Side Pagination**: All matching applications are returned in a single query; pagination should be added for large datasets.
- **Manual Entry Only**: Job details are entered manually rather than imported from external job boards.
- **Mocked Automated Tests Only**: `server/npm test` mocks Mongoose database calls rather than running against a live MongoDB Atlas test database, and there is no automated frontend/browser E2E test suite (e.g., Playwright or Cypress).

---

## AI Development Experience – Code0

Code0, the Frigga VS Code extension, was used to review the existing ApplyTrack implementation. These were analysis and review activities; no application source code was generated or modified. Findings were independently checked against the repository files and Git state.

### 1. Project Architecture Analysis

- **How Code0 helped:** Code0 Chat helped inspect the React frontend, Express backend, Mongoose model, middleware, database configuration, and how the server starts.
- **What I independently verified:** I reviewed `client/src/App.jsx`, the client components and API services, `server/src/app.js`, `server/src/server.js`, the route and middleware files, `server/src/models/Application.js`, and `server/src/config/db.js`.
- **Outcome:** The project follows a React/Vite client and Express/Mongoose API structure. The server connects to MongoDB before it begins listening, and request handling is separated into routes, middleware, controllers, and a model.

### 2. CRUD Workflow Mapping

- **How Code0 helped:** Code0 Chat traced application actions from React event handlers through Axios requests and Express endpoints to the MongoDB operations.
- **What I independently verified:** I followed the create, list/detail read, update, and delete paths through `client/src/components/ApplicationModal.jsx`, `client/src/components/ApplicationsTable.jsx`, `client/src/api/applicationsApi.js`, `server/src/routes/applicationRoutes.js`, and `server/src/controllers/applicationController.js`.
- **Outcome:** The controllers use Mongoose `create`, `find`/`findById`, `findByIdAndUpdate`, and `findByIdAndDelete`. The dashboard also aggregates application counts by status. The detail modal uses the application object already loaded in the table rather than fetching it by ID.

### 3. MongoDB Integration and Security Review

- **How Code0 helped:** Code0 Chat reviewed MongoDB connection configuration, schema constraints, environment-variable handling, and what the automated tests actually exercise.
- **What I independently verified:** I checked `server/src/config/db.js`, `server/src/models/Application.js`, `server/src/server.js`, `.gitignore`, the environment templates, and `server/tests/application.test.js`.
- **Outcome:** Startup fails if MongoDB cannot be connected; the schema defines required fields, enums, defaults, length limits, timestamps, and indexes. The local `server/.env` is ignored and not tracked, but contains database credentials and should be treated as sensitive. The application routes have no authentication or ownership checks.

### 4. Code Quality and Maintainability Review

- **How Code0 helped:** Code0 Chat identified maintainability and scaling concerns and tied them to specific implementation files with priority classifications.
- **What I independently verified:** I reviewed the request validation in `server/src/middleware/validateApplication.js`, the controller queries in `server/src/controllers/applicationController.js`, and client state and validation in `client/src/App.jsx` and `client/src/components/ApplicationModal.jsx`.
- **Outcome:** Key improvement areas include adding authentication and authorization, pagination for the unbounded application list, and reducing duplicated validation between client and server. Search uses case-insensitive regular expressions; that approach may become inefficient as the collection grows.

### 5. Git History and Repository Review

- **How Code0 helped:** Code0 Git Tree and Chat helped review the branch, commits, working-tree state, ignored environment files, and repository security.
- **What I independently verified:** I checked the current branch and history, working-tree diffs, tracked environment-file paths, and `.gitignore`.
- **Outcome:** At review time, the branch was `main` and the working tree was clean. The history contained the initial application commit and a later README/screenshots documentation commit. Environment templates were tracked, while local `.env` files and `node_modules` were ignored.

### Test Scope

The automated backend tests use mocked Mongoose operations for CRUD and aggregation, plus synchronous schema validation; they do **not** connect to MongoDB. Live MongoDB integration testing is distinct from these mocked tests and was not performed as part of this review. The manual Atlas integration steps are documented in [Real MongoDB Atlas Integration Testing](#3-real-mongodb-atlas-integration-testing-manual).
