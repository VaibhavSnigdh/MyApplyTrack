# ApplyTrack — Job Application Tracker

ApplyTrack is a full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) web application designed to help job seekers organize and track their job applications, companies, target roles, interview stages, and notes from a clean SaaS-style dashboard.

---

## Features

- **Dashboard Statistics**: Real-time counts for **Total Applications**, **Applied**, **Interview**, **Selected**, and **Rejected** stored and aggregated directly in MongoDB.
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
- **Hardened REST API**:
  - Input validation middleware, ObjectId validation, centralized error handling, proper HTTP status codes, and configurable CORS.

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
│   ├── vite.config.js          # Dev server & /api proxy to backend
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
│   ├── tests/                  # Automated REST API & schema unit tests
│   └── .env.example            # Backend environment variable template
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

- **Node.js** v18+ (tested with v24.13.1)
- **npm** v9+
- A **MongoDB Atlas** cluster and connection string

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in `ApplyTrack/` (or `ApplyTrack/server/.env`):

```bash
cp .env.example .env
```

Update `.env` with your MongoDB Atlas credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/applytrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files or database credentials to version control. `.gitignore` already excludes `.env` files.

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

### Automated Backend API & Schema Tests

Run the Express REST API, validation middleware, error handler, and Mongoose schema tests (`11/11` passing using mocked Mongoose operations so tests run deterministically offline):

```bash
cd server
npm test
```

Covered automated test cases in `server/tests/application.test.js`:
- `GET /api/health` returns `200 OK`
- `POST /api/applications` creates valid applications (`201`) and rejects missing fields or non-HTTP(S) URLs (`400`)
- `GET /api/applications` handles company/role search (escaping regex special characters like `C++`), status filtering, and invalid status rejection (`400`)
- `GET /api/applications/stats` aggregates counts by status
- `GET /api/applications/:id` validates ObjectIds (`400`) and handles missing documents (`404`)
- `PUT /api/applications/:id` updates records (`200`) and rejects empty payloads (`400`)
- `DELETE /api/applications/:id` deletes records (`200`) and handles missing documents (`404`)
- Unknown routes return `404`
- Mongoose `Application` schema enforces required fields, enums, and defaults

### Frontend Production Build Verification

Verify that all JSX, Axios modules, and Tailwind CSS bundle cleanly:

```bash
cd client
npm run build
```

### Live MongoDB Atlas & Persistence Verification

1. Ensure `server/.env` has a valid `MONGODB_URI`.
2. Start both `server` (`npm run dev`) and `client` (`npm run dev`).
3. Verify `GET http://localhost:5000/api/health` returns `{"success":true,"status":"ok","database":"connected"}`.
4. Create, read, update, and delete an application via `POST`/`GET`/`PUT`/`DELETE /api/applications`, restart the backend server, and verify records persist in the `applytrack` database.
5. Open `http://localhost:5173` in a browser to verify adding, editing, inline status changing, searching, filtering, viewing details, and deleting applications.

---

## Screenshots

> Capture screenshots of your running ApplyTrack dashboard at `http://localhost:5173` and save them to the paths below before final submission:

1. **Dashboard Overview (Stats Cards, Sidebar & Applications Table)**
   - Placeholder path: `docs/screenshots/01-dashboard-overview.png`
   - `![ApplyTrack Dashboard Overview](docs/screenshots/01-dashboard-overview.png)`

2. **Add / Edit Application Modal**
   - Placeholder path: `docs/screenshots/02-add-edit-modal.png`
   - `![ApplyTrack Add and Edit Modal](docs/screenshots/02-add-edit-modal.png)`

3. **Search & Status Filtering + Application Details Modal**
   - Placeholder path: `docs/screenshots/03-filter-and-details.png`
   - `![ApplyTrack Filter and Application Details](docs/screenshots/03-filter-and-details.png)`

---

## Limitations

- **Single-User Workspace**: No user authentication or multi-tenant accounts are included in this MVP.
- **No Server-Side Pagination**: All matching applications are returned in a single query; pagination should be added for large datasets.
- **Manual Entry Only**: Job details are entered manually rather than imported from job boards.
- **No Automated Frontend / Browser E2E Test Suite**: Automated tests cover backend Express routes, validation, error handling, and Mongoose schema rules, plus `vite build` compilation; browser UI interactions are verified manually rather than via Playwright/Cypress or React Testing Library.

---

## Code0 AI Development Experience

- **Code0 Usage Disclosure**: **Code0 was not used** during the development or testing of ApplyTrack. No Code0 sessions, commands, or outputs are claimed.
- **AI Tool Actually Used**: **Google Antigravity** assisted with end-to-end engineering under the 3-hour deadline:
  - Creating the `ApplyTrack/` monorepo structure (`client/`, `server/`, `.env.example`, `server/.env.example`, `.gitignore`, `README.md`).
  - Implementing the Express REST API, Mongoose schema, input validation, centralized error handling, and React + Vite + Tailwind CSS + Axios frontend.
  - Diagnosing and resolving a Windows Node.js `querySrv ECONNREFUSED` DNS issue in `server/src/config/db.js` via fallback DNS resolution.
  - Verifying `npm test` (`11/11`), `npm run build`, live MongoDB Atlas CRUD, and data persistence across a backend restart.
