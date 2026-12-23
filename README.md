<div align="center">

# 🤖 MindBot Chat

A full-stack AI chatbot built on Google Gemini, with an optional OpenAI provider. It supports guest and signed-in chat, ChatGPT-style file attachments (RAG), message editing, cross-conversation memory, token and cost tracking, and an automated evaluation suite, wrapped in a responsive UI with an animated robot mascot.

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)

---

![MindBot Screenshot](./screenshots/MindBot.png)

</div>

---

## Features
 
**Chat**
- AI replies with markdown and code rendering, saved conversation history, and conversation search
- **Edit any message** you sent: the edited message and the replies after it are replaced by a fresh answer, and the old version is removed from the saved conversation
- **Guest trial**: one free message for visitors, enforced on the server per IP (not only in the browser), then a prompt to sign in
 
**Files (RAG)**
- **Attach files like ChatGPT or Claude**: click the paperclip or drag and drop PDF, DOCX or TXT files (up to 5 files, 10 MB each) with upload progress
- Files belong to the conversation they were attached in; follow-up questions keep using them
- Small files are sent to the model in full; large files are split into chunks, embedded and searched by similarity
 
**AI layer**
- **Multi-provider**: Gemini and OpenAI behind one interface, with Fast, Smart and Economy tiers and automatic model fallback
- **Conversation memory**: durable facts (preferences, ongoing projects) are extracted from chats and recalled later; users can list and delete them
- **Usage tracking**: tokens, latency and estimated USD cost per request
- **Evaluation suite**: an LLM-as-judge script that scores answers against a reference dataset and can fail a CI job below a threshold
 
**Interface**
- **Responsive layout**: full sidebar on desktop, a slim icon rail on tablets, and a slide-in drawer on phones
- **Animated mascot**: an SVG robot that waves hello, with no image files or extra packages
- Six themes with a custom accent color
- **Voice input** (speech to text with a language picker): in development on the `feature/voice-input` branch
 
**Platform**
- Auth with JWT in httpOnly cookies and bcrypt password hashing
- Structured logging (Pino), request IDs, Redis-backed rate limiting with an in-memory fallback, centralized error handling with stable error codes, Zod validation, Swagger docs, health checks, Docker Compose

## Architecture
 
```mermaid
flowchart LR
    subgraph Client [React + Vite]
        UI[Chat UI, attachments, message editing]
        Ctx[Auth / Chat contexts]
    end
 
    subgraph Server [Express API]
        MW[Request ID, rate limits, auth]
        Routes[Routes]
        Router[AI Router]
        RAG[File retrieval]
        Mem[Memory service]
        Usage[Usage tracking]
    end
 
    subgraph Providers [LLM providers]
        Gemini[Gemini]
        OpenAI[OpenAI]
    end
 
    UI --> Ctx --> MW --> Routes
    Routes --> RAG
    Routes --> Mem
    Routes --> Router
    Router --> Gemini
    Router --> OpenAI
    Routes --> Usage
    Routes --> Mongo[(MongoDB)]
    RAG --> Mongo
    Mem --> Mongo
    MW --> Redis[(Redis)]
```
 
## Tech stack
 
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, lucide-react |
| Backend | Node.js 20, Express |
| Database | MongoDB (Mongoose) |
| Cache and rate limiting | Redis (ioredis) with in-memory fallback |
| LLMs | Google Gemini API, OpenAI API (optional) |
| Embeddings | Gemini `gemini-embedding-001` |
| Auth | JWT, bcrypt, httpOnly cookies |
| Validation | Zod |
| Logging | Pino |
| API docs | Swagger / OpenAPI |
| File parsing | multer, pdf-parse 2.x, mammoth |
| Containers | Docker, Docker Compose |
 
## Project structure
 
```
MindBot/
├── client/
│   ├── public/             # favicon.svg
│   └── src/
│       ├── components/     # Layout, Sidebar, SidebarRail, ChatArea, ChatInput, Message,
│       │                   # MessageList, AttachmentChip, MindBotLogo, AuthPrompt,
│       │                   # AIPreferences, UsageSummary, MemoryManager
│       ├── context/        # AuthContext, ChatContext
│       ├── hooks/          # useAttachments, useBreakpoint, useSpeechRecognition
│       └── utils/          # apiError.js
├── server/
│   ├── config/             # db, redis, logger, swagger, ai.config, rag.config
│   ├── middleware/         # auth (protect, optionalAuth), rateLimiter, requestId, errorHandler
│   ├── models/             # User, Session, AIUsage, Document, DocumentChunk, Memory
│   ├── routes/             # auth, sessions, chat, usage, aiPreferences, documents, memory
│   ├── services/
│   │   ├── ai/             # AIProvider, GeminiProvider, OpenAIProvider, AIRouter
│   │   └── ...             # session, usage, embedding, document, rag, memory, chunking, text extraction
│   ├── validators/         # Zod schemas
│   ├── evals/              # dataset.json, score.js, run.js
│   ├── utils/              # AppError
│   └── index.js
├── docker-compose.yml
└── README.md
```
 
## Getting started
### Prerequisites
 
- Node.js 20+
- A MongoDB database (local or Atlas)
- A [Gemini API key](https://ai.google.dev/) (required) and an OpenAI API key (optional)
- Redis (optional locally; without it the app falls back to an in-memory limiter)
- Docker Desktop, if you want to run the containerized stack
 
### Run locally
 
```bash
# install dependencies
cd server && npm install && cd ..
cd client && npm install && cd ..
npm install              # root: concurrently
 
# configure environment
cp server/.env.example server/.env     # then fill in the values
 
# start client and server together
npm run dev
```
 
| Service | URL |
|---|---|
| Client | http://localhost:5173 |
| API | http://localhost:5000 |
| Swagger docs | http://localhost:5000/api/docs |
| Health check | http://localhost:5000/api/health |
 
### Run with Docker
 
```bash
# put MONGODB_URI, GEMINI_API_KEY and JWT_SECRET in a .env file next to docker-compose.yml
docker compose up -d --build
```
 
After changing dependencies or code, rebuild without cache:
 
```bash
docker compose down
docker compose build --no-cache server client
docker compose up -d
docker compose logs server --tail=50
```
 
> **Note:** the compose file runs the server with `NODE_ENV=production`, which makes the auth cookie `Secure` (HTTPS only). When testing over plain `http://localhost`, set `COOKIE_SECURE: "false"` on the server service, otherwise login appears to work but every later request is treated as a guest. Remove it once you serve over HTTPS.
 
## Environment variables
 
Set these in `server/.env`, or under `server.environment` in `docker-compose.yml`.
 
| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing auth tokens |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `CLIENT_URL` | Yes | Allowed CORS origin, e.g. `http://localhost:5173` |
| `PORT` | No | Server port (default `5000`) |
| `NODE_ENV` | No | `development` or `production` |
| `JWT_EXPIRES_IN` | No | Token lifetime (default `30d`) |
| `COOKIE_SECURE` | No | Overrides the cookie `Secure` flag (`true` / `false`). Defaults to on in production |
| `REDIS_URI` | No | Redis connection string (default `redis://localhost:6379`) |
| `LOG_LEVEL` | No | Pino log level (default `info`) |
| `OPENAI_API_KEY` | No | Enables the OpenAI provider |
| `AI_PROVIDER` | No | Default provider: `gemini` or `openai` (default `gemini`) |
| `OPENAI_MODEL_FAST`, `OPENAI_MODEL_SMART`, `OPENAI_MODEL_ECONOMY` | No | OpenAI model per tier |
| `FULL_CONTEXT_MAX_CHUNKS` | No | Files up to this many chunks are sent to the model in full (default `10`, about 5,000 words) |
| `USE_ATLAS_VECTOR_SEARCH` | No | `true` to use MongoDB Atlas `$vectorSearch` for large files |
| `ATLAS_VECTOR_INDEX` | No | Atlas Search index name (default `chunk_vector_index`) |
| `EVAL_SCORE_THRESHOLD` | No | Minimum average eval score out of 5 (default `3.5`) |
| `EVAL_TIER` | No | Tier used by evals (default `fast`) |
| `EVAL_DELAY_MS` | No | Pause between eval questions to avoid rate limits (default `1500`) |
 
## API reference
 
Interactive Swagger docs for the core endpoints (health, auth, sessions, chat) are served at `/api/docs`. The full list:
 
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Service health (MongoDB, Redis, API key) |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Sign in |
| POST | `/api/auth/logout` | No | Sign out |
| GET | `/api/auth/me` | Yes | Current user |
| PUT | `/api/auth/profile` | Yes | Update name, email, theme, accent color |
| PUT | `/api/auth/password` | Yes | Change password |
| GET, POST | `/api/sessions` | Yes | List or create conversations |
| GET, DELETE | `/api/sessions/:id` | Yes | Load or delete a conversation |
| PATCH | `/api/sessions/:id/title` | Yes | Rename a conversation |
| POST | `/api/chat` | Optional | Send a message: `{ message, sessionId?, documentIds?, editFromMessageId? }` |
| POST | `/api/documents/upload` | Yes | Upload a PDF, DOCX or TXT file (multipart, field `file`, 10 MB max) |
| GET | `/api/documents` | Yes | List uploaded files |
| DELETE | `/api/documents/:id` | Yes | Delete a file and its chunks |
| GET | `/api/memory` | Yes | List remembered facts |
| DELETE | `/api/memory/:id` | Yes | Forget a fact |
| GET | `/api/usage` | Yes | Total requests, tokens, estimated cost, and a per-model breakdown |
| GET, PUT | `/api/ai/preferences` | Yes | Read or change the tier (`fast`, `smart`, `economy`) and provider |
 
Errors always use the same shape:
 
```json
{ "success": false, "error": { "code": "AUTH_INVALID_CREDENTIALS", "message": "Invalid email or password.", "requestId": "..." } }
```
 
## How it works
 
### Chat request lifecycle
 
1. The client posts to `/api/chat`. The message appears immediately, using a temporary session ID until the server returns a real one.
2. `optionalAuth` reads the JWT cookie. A valid token attaches the user; otherwise the request continues as a guest.
3. A rate limiter is chosen by user type: per-user per-minute for logged-in users, a per-IP daily cap for guests.
4. Zod validates the body.
5. For logged-in users, the session is loaded or created. File retrieval and memory retrieval run in parallel and fail soft (an empty result, never an error).
6. The retrieved file text and remembered facts are added to the system prompt for that one request.
7. `AIRouter` picks the provider and tier, and the provider tries each model in the tier until one succeeds.
8. The reply is returned as JSON. For logged-in users the exchange is saved, usage is recorded, and a background job extracts memorable facts without delaying the response.
 
### Editing messages
 
Editing sends the original message's ID as `editFromMessageId`. The server answers the new version using only the conversation before that message, then, **only after a successful reply**, removes the old message and everything after it and saves the new pair. A failed edit never destroys the conversation, and the edited message keeps its attached files.
 
### AI provider system
 
All model calls go through `AIProvider` (`server/services/ai/`). A new provider only implements `isConfigured()` and `openStream()`; fallback, error mapping and stream collection are shared.
 
- **Tiers** map to ordered model lists in `server/config/ai.config.js`. The first model is tried first; later ones are fallbacks on quota (429), not-found (404) and similar errors.
- **Provider choice:** the user's saved preference, then `AI_PROVIDER`, then any provider with a configured key.
 
> Google retires Gemini models regularly. If requests start failing with 404, check the [deprecations page](https://ai.google.dev/gemini-api/docs/deprecations) and update `MODEL_TIERS` in `server/config/ai.config.js`. The memory extractor model in `server/services/memory.service.js` and the judge model in `server/evals/score.js` are separate settings that need the same attention.
 
### File attachments and RAG
 
1. Files upload as soon as they are picked or dropped, with a progress bar and a "Processing" state while the server reads them.
2. The server extracts text (`pdf-parse` for PDF, `mammoth` for DOCX), splits it into about 500-word chunks with 50 words of overlap, embeds each chunk with `gemini-embedding-001`, and stores them with the owner's user ID.
3. When the message is sent, the file IDs are saved on the conversation, so follow-up questions in the same chat keep using them.
4. At answer time, only that conversation's files are searched, never the user's whole library:
   - **Small files** (up to `FULL_CONTEXT_MAX_CHUNKS`) are sent in full, in reading order.
   - **Large files** are searched by cosine similarity (in memory by default, or Atlas `$vectorSearch` when enabled), taking the top 8 chunks with no score cutoff.
5. The text is added to the system prompt, labeled as reference material and not as instructions.
 
For Atlas Vector Search, create a vector index on `DocumentChunk.embedding` that also declares `userId` and `documentId` as filter fields, then set `USE_ATLAS_VECTOR_SEARCH=true`.
 
### Conversation memory
 
After each reply, a background job asks a small model to extract durable facts about the user and stores them with embeddings (capped at 200 per user, oldest trimmed). On later messages the three most relevant facts are added to the prompt. Facts can be listed and deleted through `/api/memory`.
 
### Cost and token tracking
 
Every logged-in reply stores an `AIUsage` record with provider, model, tier, input and output tokens, latency and an estimated cost. Prices live in `PRICING` in `server/config/ai.config.js`; a model without an entry costs $0 rather than failing the request. Costs are estimates, so verify prices against the provider's pricing page.
 
### Evaluations
 
```bash
cd server
npm run eval
```
 
Sends each question in `server/evals/dataset.json` to the model with no history, files or memory, has a judge model score each answer from 1 to 5 against a reference answer, prints the results, and writes a timestamped JSON report to `server/evals/results/`. It exits with a non-zero code when the average is below `EVAL_SCORE_THRESHOLD`, so it can gate a CI job. Add harder and adversarial questions over time; an easy dataset will always score 5/5.
 
### Responsive layout
 
| Screen width | Sidebar |
|---|---|
| 1024px and wider | Full sidebar, collapsible to an icon rail |
| 768–1023px | Icon rail by default (logo, new chat, search, history, account) |
| Under 768px | Hidden; a menu button opens it as a drawer with a backdrop |
 
## Security and rate limiting
 
| Limiter | Limit |
|---|---|
| Global | 100 requests per minute |
| Login and register | 10 per 15 minutes per IP in production (100 in development) |
| Chat (logged in) | 30 per minute per user |
| Chat (guest) | 3 per day per IP in production (50 in development) |
 
- Limits use Redis counters and fall back to in-memory counters if Redis is unavailable. In-memory counters are per instance, so use Redis for multi-instance deployments.
- Passwords are hashed with bcrypt (cost 12) and excluded from queries by default.
- Auth tokens are JWTs in httpOnly, `SameSite=strict` cookies.
- All input is validated with Zod; uploads are limited by type and size.
- Every file, memory and session query is filtered by the owning user's ID.
- Unexpected errors are logged with full detail and a request ID.
 
## Troubleshooting
 
| Symptom | Likely cause and fix |
|---|---|
| Logged in, but chat says "Free trial limit reached" or "Not authenticated" | The cookie is not reaching the server. Over plain HTTP in Docker, set `COOKIE_SECURE=false`, clear cookies for localhost, and log in again |
| A new route returns "Route ... not found" | The route is mounted after the 404 handler in `server/index.js`. Mount all routes before it |
| Redis `ECONNREFUSED` spam in the logs | Redis isn't running. Run `docker compose up -d redis`, or ignore it, since the app falls back to memory |
| AI requests return 404 or "All AI models failed" | A model was retired. Update `MODEL_TIERS` in `server/config/ai.config.js` |
| Uploads fail with "embedding model not found" | `EMBEDDING_MODEL` in `server/config/rag.config.js` is retired. Use `gemini-embedding-001` or its current replacement |
| PDF upload fails with "pdfParse is not a function" | `pdf-parse` 2.x exports a `PDFParse` class. Make sure `server/services/textExtractor.service.js` is the current version |
| Server container fails its health check | Run `docker compose logs server --tail=50`. Common causes are a missing npm package (rebuild with `--no-cache`) or a syntax error in an edited file |
| Memory never fills | The extractor model in `memory.service.js` is likely retired, and failures there are only logged at debug level |
| Eval run scores 0 or hits 429 | The judge or chat model is unavailable, or you hit free-tier limits. Increase `EVAL_DELAY_MS` |
| UI changes don't appear in Docker | Rebuild the client image: `docker compose build --no-cache client && docker compose up -d` |
 
## Scripts
 
| Location | Command | Description |
|---|---|---|
| root | `npm run dev` | Run client and server together |
| `server/` | `npm run dev` | Run the server only |
| `server/` | `npm run eval` | Run the AI evaluation suite |
| `client/` | `npm run dev` | Run the client only |
| `client/` | `npm run build` | Production client build |


 
