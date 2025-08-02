# Home Chat Assistants – Development Plan (v1 MVP)

This plan translates PRD.md into an actionable, prioritized roadmap with milestones, tasks, owners (TBD), and acceptance checks.


Milestone 0 — Project Scaffold & Tooling
1. Repository setup
   - Create monorepo or two repos (api, web) [TBD].
   - Add LICENSE, README, PRD.md, TODO.md.
   - Basic CI (lint + tests) [optional in v1].
   - Acceptance: Repo boots locally; readme covers bootstrap.

2. Docker & Compose
   - Services: postgres, flask-api, nginx-spa.
   - Volumes: postgres data, uploads, temp/audio.
   - Network: bind http://raspberry.local:9000.
   - Acceptance: `docker compose up` brings stack online; healthchecks pass.

3. Backend scaffold (Flask)
   - Structure: app/, blueprints/, services/, models/, migrations/ (Alembic), tests/.
   - Config via env: DB_DSN, N8N_WEBHOOK_BASE, STORAGE_DIRS, POLL_INTERVAL.
   - Lint: ruff; Tests: pytest.
   - Acceptance: `pytest` runs sample test; `ruff` passes.

4. Frontend scaffold (mobile-first, dark-only)
   - Tech: Tailwind CSS + shadcn/ui + Alpine/HTMX or minimal React [TBD].
   - Build: Vite or Nginx-served static.
   - Acceptance: Landing page loads; bundle <= 1MB budget baseline.


Milestone 1 — Data Model & Migrations (PostgreSQL)
1. Schema
   - assistants(id, name, description, icon, color, workflow_id, created_at)
   - chats(id, assistant_id, title, created_at)
   - messages(id, chat_id, role[user|assistant|system], content, created_at)
   - attachments(id, message_id, filename, mime_type, path)
2. Migrations
   - Alembic initial revision.
3. Indices & constraints
   - FKs with cascade; idx on chats.assistant_id, messages.chat_id, created_at.
4. Acceptance: Migrate up/down cleanly; psql sanity queries work.


Milestone 2 — Core API Endpoints (Flask)
1. Assistants
   - GET /api/assistants → list
   - POST /api/assistants → create (validate required fields)
   - Acceptance: Unit tests for validation, 201/400/409.

2. Chats
   - GET /api/chats?assistantId=
   - Policy: create chat on first message only (see Messages).
   - Acceptance: Filters per assistant; pagination [simple cursor or limit/offset].

3. Messages
   - POST /api/messages
     - Body: chatId? assistantId? content? attachments? audio?
     - Behavior:
       a) If chatId missing, create new chat (title rule TBD).
       b) Persist user message + attachments.
       c) If audio present → store temp, send to Whisper, get text, delete temp.
       d) Forward payload to n8n webhook (workflow_id from assistant).
       e) Return 202 with pending status.
   - GET /api/messages/:chatId
     - Returns ordered messages; supports since=timestamp for polling.
   - Acceptance: Unit tests cover text, file, audio flows; error paths.

4. Storage
   - Directories: uploads/, temp/audio/.
   - Size/type: no limits; capture mime and original filename.
   - Cleanup: temp audio deleted after transcription.

5. Polling service
   - 2s polling to n8n for pending responses (or callback via stored job id if available).
   - Persist assistant message on completion.
   - Acceptance: Simulated n8n stub returns; messages appear in GET.


Milestone 3 — Frontend (UI/UX)
1. Dashboard / Assistants
   - Grid cards (icon, name, description, color).
   - FAB “Add Assistant” → modal/form.
   - Acceptance: Create assistant yields list refresh <1s.

2. Chat View
   - Layout: sidebar threads (hamburger on mobile), header (icon+name), message list (markdown prose), composer (textarea + Send + Upload + Mic).
   - Optimistic UI for outbound messages.
   - Acceptance: Send shows immediately; replaces/augments with response.

3. File upload
   - Preview filename(s). No limit enforced client-side.
   - Acceptance: Upload sends with message; appears in history.

4. Audio recording → transcription
   - Web audio: start/stop; show duration; permission UX.
   - Send to backend; display transcribed text post-return.
   - Acceptance: After stop, text shows in composer or as sent message.

5. Dark theme only
   - Tailwind tokens; shadcn/ui; ensure WCAG 2.2 AA contrast.
   - Acceptance: Axe checks pass for key screens.

6. Polling
   - 2s polling for new messages in active chat; visual loading state.
   - Acceptance: New assistant replies appear within 2s tick.


Milestone 4 — Non-Functional Requirements
1. Performance
   - Bundle <=1MB (analyze + code split or HTMX path if React too heavy).
   - Local TTFB <=500ms.
   - Acceptance: Lighthouse/WebPageTest local, Flask profiler.

2. Quality
   - PyTest coverage for services and routes.
   - Ruff configured in CI or pre-commit.
   - Acceptance: All tests pass; lint clean.

3. Accessibility
   - Keyboard navigation; aria-labels; focus states.
   - Acceptance: Axe and manual checks pass for core flows.


Milestone 5 — Deployment
1. Nginx SPA
   - Serve frontend; reverse proxy /api to Flask; large body size.
2. Docker images
   - Dockerfiles for api and web; multi-stage builds.
3. Compose production profile
   - Volumes, envs, restart policies, healthchecks.
4. Acceptance: Stack serves at http://raspberry.local:9000; end-to-end chat works.


Open Questions (from PRD)
1. System prompt per assistant? If yes, extend schema and UI.
2. Thread naming: first 60 characters of first message vs manual rename.


Backlog (post-v1 roadmap)
- Streaming responses (SSE).
- Roles & login.
- Push notifications (PWA).
- Light/Dark mode switch.
- Filtering/searching in history.


Task Breakdown (cross-reference)
- Scaffold & Tooling → scaffold-setup
- DB & Migrations → db-schema-migrations
- API Assistants → api-assistants
- API Chats/Messages (GET) → api-chats-messages-get
- API Messages (POST) + n8n → api-messages-post, polling-n8n-responses, file-storage-lifecycle
- Frontend Dashboard → fe-dashboard-assistant-list
- Frontend Add Assistant → fe-add-assistant-form
- Frontend Chat View → fe-chat-view, fe-optimistic-messages, fe-file-upload, fe-audio-recording, fe-polling, fe-dark-mode-theme
- Tests & Lint → tests-linting
- Nginx & Compose → nginx-config, docker-compose
- Performance & A11y → performance-budgets, a11y-dark-theme
- Open Questions → open-questions