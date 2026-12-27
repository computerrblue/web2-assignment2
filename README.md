# Assignment 2 — Events API with Express

- **Full name:** Amir Kudaibergen
- **Group:** SE-2536
- **Last digit of student ID:** 5
- **Variant:** 5 — Events, `/api/events`, filter by `city`

A REST API built with Express 5 in an MVC-style structure. Records are stored in `data/events.json`.

## How to run

Requires Node.js 22 or newer.

```bash
npm install
npm start      # start the server
npm run dev    # start with automatic restart on changes
```

The server runs on `http://localhost:3000`. Set the `PORT` environment variable to use another port.

## Endpoints

| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/` | API info | 200 | — |
| GET | `/api/events` | List of events, optional `?city=<value>` filter (case-insensitive) | 200 | — |
| GET | `/api/events/:id` | One event | 200 | 404 |
| POST | `/api/events` | Create an event | 201 + `Location` | 400 |
| PUT | `/api/events/:id` | Replace an event, all required fields must be sent | 200 | 400, 404 |
| PATCH | `/api/events/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/events/:id` | Delete an event | 204 | 404 |

An unsupported method on these paths returns 405 with an `Allow` header. Any other path returns 404.

### Fields

| Field | Required | Rule |
| --- | --- | --- |
| `title` | yes | non-empty string |
| `city` | yes | non-empty string |
| `date` | yes | real date in `YYYY-MM-DD` format |
| `capacity` | no | integer greater than 0 |
| `id`, `createdAt`, `updatedAt` | — | set only by the server, client values are ignored |

## Architecture

Every request first goes through the global middleware in `src/app.js`: the request ID, the logger and `express.json()`. The router then matches the method and path; for POST, PUT and PATCH it runs the validation middleware, which uses the rules from the model. If the body is valid, the controller reads `req`, calls the model and sends the JSON response with the right status code. The model is the only layer that reads and writes the data file, and it knows nothing about `req` and `res`. Unknown paths reach the not-found middleware, and any error, including one thrown in async code, reaches the error handler registered last.

## What Express replaced

Things I wrote by hand in Assignment 1 that Express now does:

1. **Matching routes:** the `routes` table and the loop in `route()` are replaced by `express.Router()` and `router.route()`.
2. **Route parameters:** `splitPath()`, `matchPath()` and `safeDecode()` are replaced by `req.params`.
3. **Query string:** `new URL(...)` and `url.searchParams` are replaced by `req.query`.
4. **Body parsing:** `readRawBody()` and `parseBody()` are replaced by `express.json()`.
5. **JSON responses:** `sendJson()` with `res.writeHead()`, `JSON.stringify()` and `res.end()` is replaced by `res.status().json()`.
6. **Async errors:** the `try/catch` around `route()` in `server.js` is replaced by Express 5, which passes rejected promises to the error handler.

## AI usage statement

Claude (Anthropic) was used to write the initial version of the project: the application code, the Postman collection and this README. The validation rules and the sample data come from my Assignment 1, which was also created with Claude's help.
