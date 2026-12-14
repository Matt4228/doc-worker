# Doc Worker

LLM-powered document intelligence. Upload a PDF or text file, then ask natural-language questions about it in a chat interface backed by Claude.

## How it works

1. Upload a PDF or `.txt` file through the frontend.
2. The backend extracts its text page by page (`pypdf` for PDFs), stores it with the original file in Postgres, and indexes it for retrieval (see [Long documents](#long-documents)).
3. Each question goes to Claude via the Anthropic API with the conversation so far and either the whole document (short ones) or the passages most relevant to the question (long ones).
4. Both sides of the exchange are saved with their citations, so history survives a page reload.

## Long documents

Sending the whole document with every question stops working for long ones: the 501-page Pro Git book is about 315k tokens, or $0.16 a question on Haiku 5.5. So documents over 60,000 characters (about 20 pages) use retrieval:

1. At upload, each page's text is split into chunks of 350 words (50 overlapping), so no chunk crosses a page.
2. Each chunk is embedded with Voyage AI's `voyage-4` and stored in Postgres with pgvector.
3. The question (plus the previous one, for follow-ups) is embedded the same way, and the 6 closest chunks go to Claude, numbered.
4. Claude cites the chunks it used. The server checks every citation against what was retrieved and drops any that don't match, so a page chip can only point at a passage the model was actually given.
5. Clicking a chip scrolls the PDF viewer to that page and underlines the passage.

Short documents keep the whole-document path, which can also answer questions about the document as a whole, such as summaries.

The settings come from an eval in [`backend/eval/`](backend/eval/README.md): 30 questions about Pro Git, answered by each method and graded against reference answers. Embedding retrieval answered 30 of 30 correctly, the same as sending the whole book, at $0.0004 a question instead of $0.158. Keyword search missed "how do I" questions worded differently from the book. Whole-document answers cited the book's printed page numbers instead of the PDF's, so short documents show no page chips. [Full results and the reasoning behind each setting](backend/eval/README.md#results-and-decisions-2026-12-13).

## Stack

- **Backend:** Python, FastAPI, asyncpg (raw SQL, no ORM), pypdf, Anthropic API, Voyage AI embeddings
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Database:** PostgreSQL with pgvector

## Project layout

```
backend/    FastAPI app: routes, services, DB access, retrieval eval
frontend/   Next.js app: upload UI, document list, chat window, PDF viewer
```

## Local development

### Prerequisites

- Python 3.12
- Node.js 18+
- PostgreSQL with the pgvector extension, running locally or reachable via `DATABASE_URL` (Neon has it)
- An Anthropic API key
- A Voyage AI API key, for embeddings (the free token allowance covers normal use)

### Backend

```bash
cd backend
python -m venv venv
./venv/Scripts/activate   # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt

createdb docworker        # or create the database however you prefer

cp .env.example .env
# fill in DATABASE_URL, ANTHROPIC_API_KEY, VOYAGE_API_KEY, and DEMO_PASSWORD

uvicorn main:app --reload
```

Tables are created automatically on startup (`CREATE TABLE IF NOT EXISTS`), so there's no separate migration step.

Run the tests from `backend/`:

```bash
pip install -r requirements-dev.txt
pytest
```

The pgvector tests are skipped unless `TEST_DATABASE_URL` points at a database that has the extension. CI runs them against a pgvector container.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_API_URL if the backend isn't at http://localhost:8000

npm run dev
```

Then open http://localhost:3000.

## API

Every `/documents` and `/chat` request needs `Authorization: Bearer <DEMO_PASSWORD>`, and a missing or wrong password gets a 401. The check is attached where the routers are included in `main.py`, so new routes under those prefixes are protected automatically. It also fails closed: if `DEMO_PASSWORD` isn't set, the API answers 503 instead of serving requests. `/health` stays open for the host's health check, and `GET /auth/check` lets the frontend verify a password before saving it.

| Method | Path | Description |
|---|---|---|
| POST | `/documents/upload` | Upload a PDF or `.txt` file |
| GET | `/documents/` | List uploaded documents |
| DELETE | `/documents/{id}` | Delete a document and its chat history |
| POST | `/chat/` | Ask a question about a document. Returns the answer, its sources (cited passages and pages), and whether it used the whole document or retrieval. |
| GET | `/chat/{id}/history` | Get the full chat history for a document |

## Deployment

The live demo runs on free tiers: the FastAPI backend on [Render](https://render.com) (configured in `render.yaml`), the Next.js frontend on [Vercel](https://vercel.com), and Postgres on [Neon](https://neon.com). The backend and database are both in AWS us-east-1.

Because the backend URL is public and every chat request costs money, there are two guardrails: the demo password above, and a monthly spend limit on the Anthropic workspace that the deployed API key belongs to. The model defaults to Claude Haiku 5.5 (`ANTHROPIC_MODEL` to change it).

Things that are easy to get wrong:

- **`NEXT_PUBLIC_API_URL` is baked into the frontend at build time.** Next.js inlines `NEXT_PUBLIC_*` variables into the JavaScript bundle, so changing it in Vercel needs a redeploy to take effect. Everything in it is public, which is why the demo password is typed in by the visitor and never stored in a `NEXT_PUBLIC_` variable.
- **`ALLOWED_ORIGINS` on Render must exactly match the Vercel URL** (scheme included, no trailing path). Otherwise the browser blocks every request with a CORS error.
- **Remove `&channel_binding=require` from Neon's connection string.** asyncpg doesn't recognize that parameter and passes it to Postgres as a server setting, which rejects the connection. Keep `sslmode=require`.
- **The first request after the backend has been idle takes about a minute,** because Render's free tier sleeps after 15 minutes without traffic. The password screen says so while it waits.
- **Documents uploaded before retrieval have no chunks.** They keep working through the whole-document path. To index them, run `python -m scripts.backfill` from `backend/` with `DATABASE_URL` pointing at that database. It skips documents that already have chunks, so it's safe to run again.

To deploy your own copy: create a Neon project, then in Render choose New > Blueprint and pick this repo. Enter `DATABASE_URL`, `ANTHROPIC_API_KEY`, `VOYAGE_API_KEY`, `DEMO_PASSWORD`, and (temporarily) `http://localhost:3000` for `ALLOWED_ORIGINS`. Import the repo into Vercel with Root Directory `frontend` and `NEXT_PUBLIC_API_URL` set to the Render URL, then update `ALLOWED_ORIGINS` on Render to the Vercel URL.
