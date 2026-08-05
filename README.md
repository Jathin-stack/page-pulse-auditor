# Page Pulse

> Website SEO & Page Auditor — instantly inspect any webpage.

Built for Digital Heroes Training Task  
[digitalheroesco.com](https://digitalheroesco.com)

---

## Project Overview

Page Pulse is a full-stack web application that audits any public webpage URL. The user enters a URL, the backend fetches the page, parses the HTML, and returns a structured JSON report. The frontend displays the report as a rich dashboard of metric cards with SEO health indicators.

---

## Features

| Feature | Details |
|---|---|
| URL validation | Rejects malformed URLs, auto-prepends `https://` |
| Timeout handling | 10-second timeout with meaningful error message |
| Redirect following | Follows up to 10 redirects automatically |
| Non-HTML detection | Rejects PDFs, images, and other non-HTML content |
| HTTP status | Surfaces the final response status code |
| Response time | Measures and reports end-to-end latency |
| Page title | Extracts `<title>` tag content |
| Meta description | Extracts `<meta name="description">` content |
| H1 count | Counts `<h1>` elements with health indicators |
| Images missing ALT | Counts `<img>` tags without `alt` attributes |
| Word count | Approximate visible word count (excludes `<script>`, `<style>`, `<noscript>`, `<svg>`) |
| SEO health badges | PASS / WARN / FAIL badges per metric |
| URL history | Last 5 searched URLs persisted in `localStorage` |
| Copy JSON | Copies the full report to clipboard |
| Download JSON | Downloads the report as a `.json` file |
| Toast notifications | Success toasts on copy/download |
| Enter-key submit | Form submits on Enter |
| Error alerts | Red alert box for all error conditions |
| Dark theme | Full dark glassmorphism UI, always-on |

---

## Architecture

```
page-pulse/
├── artifacts/
│   ├── api-server/          # Express 5 backend API
│   │   └── src/
│   │       ├── lib/
│   │       │   └── auditor.ts     # Core page-fetching and HTML-parsing logic
│   │       └── routes/
│   │           └── audit.ts       # POST /api/audit route handler
│   └── page-pulse/          # React + Vite frontend
│       └── src/
│           ├── App.tsx            # Router setup
│           ├── index.css          # Theme + Tailwind config
│           └── pages/             # Page components
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml           # Single source of truth for API contract
│   ├── api-client-react/          # Generated React Query hooks (Orval)
│   └── api-zod/                   # Generated Zod validation schemas (Orval)
└── README.md
```

---

## Tech Stack

### Frontend
- **React 19** + **Vite 7**
- **TailwindCSS 4** (utility-first styling)
- **TanStack React Query** (server state via generated hooks)
- **Lucide React** (icons)
- **Sonner** (toast notifications)
- **Wouter** (client-side routing)

### Backend
- **Node.js 24** + **Express 5**
- **Axios** (HTTP client for fetching target pages)
- **Cheerio** (server-side HTML parsing)
- **Pino** (structured JSON logging)
- **Zod** (request/response validation)

### Tooling
- **pnpm workspaces** (monorepo)
- **TypeScript 5.9** (strict mode)
- **Orval** (OpenAPI → React Query hooks + Zod schemas)

---

## Installation

```bash
# Install all workspace dependencies
pnpm install
```

---

## Environment Variables

### Backend Server (`artifacts/api-server`)
- `PORT` (Default: `5000`): Port the API server listens on.
- `NODE_ENV` (Default: `development`): Environment setting.

### Frontend Client (`artifacts/page-pulse`)
- `PORT` (Default: `3000`): Port the React dev server listens on.
- `BASE_PATH` (Default: `/`): Base path path for the router.
- `VITE_API_URL` (Optional): Production URL of the API server (e.g. `https://page-pulse-api.onrender.com`). If not set, the frontend defaults to relative paths `/api` proxied to `http://localhost:5000` during local development.

No external API keys are required.

---

## Run Locally

You can run the entire workspace (both frontend and backend) simultaneously using a single command:

```bash
# Start both backend and frontend concurrently
pnpm run dev
```

Alternatively, you can start them separately:

```bash
# Start the API server on http://localhost:5000
pnpm --filter @workspace/api-server run dev

# Start the frontend client on http://localhost:3000
pnpm --filter @workspace/page-pulse run dev
```

The frontend uses Vite's local dev proxy to automatically route `/api/*` traffic to the backend server running at `http://localhost:5000`.

### Codegen (after OpenAPI spec changes)

```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## API Documentation

### `POST /api/audit`

Audits a webpage and returns a structured report.

**Request body:**

```json
{ "url": "https://example.com" }
```

**Success response (200):**

```json
{
  "success": true,
  "url": "https://example.com",
  "status": 200,
  "responseTime": "315 ms",
  "title": "Example Domain",
  "metaDescription": null,
  "h1Count": 1,
  "imagesMissingAlt": 0,
  "approximateWordCount": 28
}
```

**Error responses:**

| Condition | Status | Body |
|---|---|---|
| Invalid / malformed URL | 400 | `{ "success": false, "error": "Invalid URL" }` |
| Non-HTML content type | 400 | `{ "success": false, "error": "Provided URL does not contain HTML content" }` |
| Request timed out | 422 | `{ "success": false, "error": "Request timed out" }` |
| Network unreachable | 422 | `{ "success": false, "error": "Website could not be reached" }` |

### `GET /api/healthz`

Returns server health status.

```json
{ "status": "ok" }
```

---

## Deployment

This project is deployable directly from Replit. Click **Publish** in the Replit UI to deploy to a production domain.

The frontend is served as a static build. The API server runs as a Node.js service. Replit's reverse proxy routes `/api/*` traffic to the API server and all other traffic to the frontend.

---

## Screenshots

_Add screenshots here after deployment._

| View | Screenshot |
|---|---|
| Hero / input state | _(placeholder)_ |
| Audit results | _(placeholder)_ |
| Error state | _(placeholder)_ |

---

## Folder Structure

```
.
├── artifacts/
│   ├── api-server/          # Backend Express API
│   └── page-pulse/          # Frontend React app
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec (source of truth)
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM (unused by this app)
├── scripts/                 # Shared workspace scripts
├── pnpm-workspace.yaml      # Workspace config + catalog pins
├── tsconfig.base.json       # Shared TypeScript base config
└── README.md
```
