# Assignment 2 — Expenses REST API with Express 5 (MVC)

- **Full Name:** Dias Tursynbay
- **Group:** SE-2537
- **Student ID:** 254859 (last digit: `9`)
- **Variant:** `9` — **Expenses** (`/api/expenses`)
- **Filter parameter:** `?category=<value>` (case-insensitive exact match)

A rebuild of the Assignment 1 Expenses API using **Express 5**, organized in a clean **MVC architecture** with custom middleware (request ID, logger, reusable validation, 405 method guard, 404 not-found handler, and centralized 4-argument error handler). Data is persisted asynchronously to `data/expenses.json`.

## Prerequisites

- **Node.js** v22 LTS or newer (tested on v24.14.0)
- **npm** (bundled with Node.js)

## Install and Run

```bash
# Install Express 5 (the only runtime dependency)
npm install

# Start the server (defaults to port 3000)
npm start

# Start in development mode with auto-reload
npm run dev
```

To use a custom port, set the `PORT` environment variable:

```bash
# Linux / macOS / Git Bash
PORT=4000 npm start

# Windows PowerShell
$env:PORT=4000; npm start
```

## Architecture

Every incoming HTTP request enters `src/app.js` and passes through the middleware pipeline in order: `requestId` assigns a UUID to `req.id` and sets the `X-Request-Id` header, `logger` records the start time and prints `[timestamp] <first-8-chars> METHOD path status - duration` on `res.on('finish')`, and `express.json()` parses JSON request bodies. Next, the request is dispatched to either `GET /` or the `express.Router()` mounted at `/api/expenses` (`src/routes/expenses.routes.js`), where `POST`, `PUT`, and `PATCH` run the reusable `validate` middleware using the rules defined in `src/models/expenses.model.js`. The route then calls a controller function in `src/controllers/expenses.controller.js`, which reads `req.params`/`req.query`/`req.body`, delegates data access to the model (`fs/promises` with `async/await`), and sends the JSON response. Unmatched paths fall through to `notFound` (404), unsupported methods on known paths hit `methodNotAllowed` (405 + `Allow`), and any synchronous or async error reaches the four-argument `errorHandler` registered last.

## What Express Replaced

Compared to Assignment 1 (pure `node:http`), Express 5 replaced:

1. **Manual URL & query parsing (`new URL(...)`)** — Express provides `req.path`, `req.originalUrl`, and `req.query` automatically.
2. **Manual routing & `:id` regex (`src/router.js`)** — `express.Router()`, `router.route(path)`, and `req.params.id` handle path matching, trailing slashes, and `.all()` for `405` responses.
3. **Manual stream body reading (`parseBody` with `req.on('data')` / `Buffer.concat`)** — `express.json()` reads, parses, and checks body size and JSON syntax automatically.
4. **Manual response helpers (`sendJson` / `sendNoContent` setting `Content-Type` and `Content-Length`)** — `res.status()`, `res.set()`, `res.json()`, and `res.status(204).end()` handle headers and serialization.
5. **Top-level `try/catch` error wrapper around every handler** — Express 5 automatically forwards thrown errors and rejected async Promises to the centralized `(err, req, res, next)` error-handling middleware.

## Endpoints

| Method | Path | Middleware | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/` | — | `200` (API info) | `405` |
| `GET` | `/api/expenses` | — | `200` (list; optional `?category=<value>`) | `405` |
| `GET` | `/api/expenses/:id` | — | `200` (one record) | `404`, `405` |
| `POST` | `/api/expenses` | `validate(validateExpense)` | `201` + `Location` header | `400`, `405` |
| `PUT` | `/api/expenses/:id` | `validate(validateExpense)` | `200` (replace; all required fields) | `400`, `404`, `405` |
| `PATCH` | `/api/expenses/:id` | `validate(validateExpense, { partial: true })` | `200` (partial update) | `400`, `404`, `405` |
| `DELETE` | `/api/expenses/:id` | — | `204` (empty body) | `404`, `405` |
| Any | Any unknown path | `notFound` | — | `404` |

> Validation runs as route middleware before the controller, so on `PUT` and `PATCH` an invalid body returns `400` even if `:id` does not exist.

### Response Formats

- **One record / API info:** `{ "data": { ... } }`
- **List:** `{ "count": 2, "data": [ ... ] }`
- **Validation error:** `{ "error": { "status": 400, "message": "Validation failed", "details": ["description is required"] } }`
- **Invalid JSON:** `{ "error": { "status": 400, "message": "Invalid JSON in request body" } }`
- **Not found / Method not allowed:** `{ "error": { "status": 404, "message": "Expense not found" } }`
- **Server error:** `{ "error": { "status": 500, "message": "Internal server error", "requestId": "..." } }`

## Project Structure

```text
assignment2-tursynbay/
├── src/
│   ├── app.js                         # Creates Express app, registers middleware and routes
│   ├── server.js                      # Reads PORT, initializes storage, starts server
│   ├── routes/
│   │   └── expenses.routes.js         # express.Router() mounted at /api/expenses
│   ├── controllers/
│   │   └── expenses.controller.js     # Reads req, calls model, sends JSON (no fs)
│   ├── models/
│   │   └── expenses.model.js          # fs/promises CRUD + Variant 9 validation (no req/res)
│   ├── middleware/
│   │   ├── requestId.js               # Generates UUID, sets req.id & X-Request-Id
│   │   ├── logger.js                  # Logs timestamp, 8-char ID, method, path, status, ms
│   │   ├── validate.js                # Reusable validation middleware
│   │   ├── methodNotAllowed.js        # 405 response with Allow header
│   │   ├── notFound.js                # 404 JSON response for unknown paths
│   │   └── errorHandler.js            # 4-argument centralized error handler
│   └── utils/
│       └── httpError.js               # HttpError class for operational 4xx errors
├── data/
│   └── expenses.json                  # 6 sample Expense records
├── postman/
│   └── assignment2.postman_collection.json
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Postman Collection

Import `postman/assignment2.postman_collection.json` (Collection v2.1) into Postman while the server is running on `http://localhost:3000`. It includes:

- All 7 endpoints plus the `?category=food` filter request
- 5 error cases: invalid JSON (`400`), validation error (`400` with `details`), record not found (`404`), unsupported method (`405` + `Allow`), and unknown path (`404`)
- Built-in test assertions checking status codes, headers (`Location`, `Allow`, `X-Request-Id`), and response bodies

## AI Usage Statement

I used an AI coding assistant (Google Antigravity) to help build the Express 5 MVC project structure, custom middleware, model and controller code, Postman v2.1 collection, README documentation, and automated verification script. I am responsible for reviewing, testing, understanding, and explaining the submitted code during the oral defense.
