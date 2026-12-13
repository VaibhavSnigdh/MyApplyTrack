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

## Code0 AI Development Experience

*Pending:* **Code0 has not been used in this repository yet.** No Code0 activities, outputs, or sessions are claimed here. This section will be updated after performing actual Code0 workflows.
