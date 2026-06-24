# Art Teacher

An AI-powered art tutoring chat app featuring Van Gogh as a tough-love, witty AI art teacher. Users chat to learn art techniques, discover art styles, get creative challenges, and break through artist's block — powered by an OpenAI vector store corpus.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/art-teacher run dev` — run the React frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Required env: `OPENAI_API_KEY` — OpenAI API key (stored as a secret)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (Tailwind CSS, shadcn/ui, Framer Motion, wouter)
- API: Express 5 + OpenAI Responses API (`client.responses.create()`)
- AI: GPT-4o-mini via OpenAI Responses API (NOT the deprecated Assistants API)
- File search: OpenAI vector store (`vs_6a3bfab583fc8191a8d422ab399a3a7f`)
- Build: esbuild (CJS bundle for api-server)

## Where things live

- `artifacts/art-teacher/` — React + Vite frontend
- `artifacts/api-server/` — Express 5 API server
- `artifacts/api-server/config.json` — assistant config (name, instructions, model, vector_store_id)
- `artifacts/api-server/src/routes/chat.ts` — chat, upload, and config API routes
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/` — generated React Query hooks
- `lib/api-zod/` — generated Zod validation schemas

## Architecture decisions

- Uses OpenAI **Responses API** (`client.responses.create()`) with `previous_response_id` for conversation chaining — NOT the deprecated Assistants/Threads API.
- Vector store is pre-loaded and attached via `tools: [{ type: "file_search", vector_store_ids: [...] }]` — never rebuilt.
- User file uploads use `purpose: "assistants"` and are attached per-message via `attachments` — the vector store is always included alongside.
- Van Gogh jokes appear every 4th message globally (server-side counter).
- No database — chat state is kept client-side (previousResponseId chain).
- File uploads handled via `multer` (memory storage) directly on the Express server, then streamed to OpenAI.

## Product

- Hero section with Van Gogh persona, tagline, and animated starry background
- 4 suggested starter prompts (clickable)
- Dark mode by default with toggle (persisted to localStorage)
- Chat interface with Framer Motion message animations
- Expandable citations ("References" accordion) per AI message
- Achievement badge system (First Stroke, Challenge Accepted, Style Explorer, Van Gogh Fan)
- Van Gogh joke toasts every few messages
- File upload (PDF, TXT, DOCX) via paperclip button

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The OpenAI Responses API (`client.responses`) is top-level — do NOT use `client.beta.assistants` or `client.beta.threads`.
- `previous_response_id` must be omitted (not null) on the first message — pass it only when it exists.
- The `@workspace/db` package is still a dependency of api-server but not imported — this app has no database.
- File upload endpoint uses `multer` memory storage then passes `new Blob([new Uint8Array(buffer)])` to avoid Buffer type errors with Node 24.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
