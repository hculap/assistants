Product Requirements Document – Home Chat Assistants (v0.1)

Release Date: August 1, 2025

Field	Value
Product Owner	(You)
Development Team	TBD
Repository	TBD
Status	Draft


⸻

1. Product Goal

Provide a single-account, responsive (mobile-first) web interface within a local (VPN) network for chatting with multiple assistants connected to n8n workflows.

2. Scope for Version v1 (MVP)

No	Feature	Description
F1	Assistant List	Card with icon, name, description, color. Click → opens chat.
F2	Add Assistant	Form (name, description, icon from catalog, color, workflowId).
F3	Conversation History	Sidebar (ChatGPT layout): list of all threads, filtered by assistant.
F4	Text Chat	Messages sent as JSON to the n8n webhook; response returned as text.
F5	File Upload	Any type/size; file sent in binary along with the request to n8n.
F6	Audio Recording → Transcription	Web recording, temporary storage, sent to local Whisper; file deleted after transcription.
F7	Dark Mode Only	Entire UI in dark theme.
F8	No Login	App operates in a closed VPN network; no accounts or roles.

Out of Scope (v1): multi-user, roles, streaming responses, WebSocket/SSE, push notifications, light mode.

3. Key Assumptions
	1.	Application hosted on Raspberry Pi (Docker) along with Home Assistant and n8n.
	2.	Communication is unencrypted (HTTP) – tunneled via existing VPN.
	3.	Backend: Flask + PostgreSQL; frontend: Tailwind CSS + shadcn/ui + Alpine/HTMX (or minimal React).
	4.	No message or file size limits.
	5.	REST polling (every 2s) to check n8n response status.

4. Personas

Persona	Main Need
Owner (single user)	Quick mobile access to dedicated assistants powered by n8n.

5. User Stories & Acceptance Criteria

ID	User Story	Acceptance Criteria
US1	As a user, I want to add an assistant so that I can start chatting with it.	– I see a form with 5 fields. – Empty field validation. – New assistant appears in the list after saving.
US2	As a user, I want to switch to another assistant to continue a different conversation.	– Clicking a card loads the assistant chat in <1s.
US3	As a user, I want to send a message and receive a response to conduct a conversation.	– Message appears instantly (optimistic UI). – Response appears when the backend returns text.
US4	As a user, I want to attach a file to my message so the assistant can process it.	– File name preview. – No type/size limit.
US5	As a user, I want to record and send a voice message so I can chat without typing.	– Hold/microphone start-stop. – After transcription, text appears in the chat window.
US6	As a user, I want to see a list of previous conversations so I can return to history.	– Sidebar on the left shows title (snippet of first message) and date.

6. Screen Wireframes (low-fi)
	1.	Dashboard / Assistants – grid of cards (icon, color). +FAB “Add Assistant”.
	2.	Chat View
	•	Sidebar (hamburger on mobile) – list of threads
	•	Header – assistant name, icon
	•	Message list – bubbles (Tailwind prose for markdown)
	•	Composer – textarea + Send button + Upload icon + Mic icon.

7. Architecture & API

┌────────┐      POST /api/assistants        ┌───────────────┐
│  UI    │◀───────────────────────────────▶│   Flask API   │─▶ n8n webhook
└────────┘       GET /api/messages         └───────────────┘

7.1 Endpoints

Method	URL	Description
GET /api/assistants	List assistants	
POST /api/assistants	Add assistant	
GET /api/chats?assistantId=	Fetch threads	
POST /api/messages	Send message/files	
GET /api/messages/:chatId	Poll new messages	

7.2 Database Model (PostgreSQL)

assistants(id, name, description, icon, color, workflow_id, created_at)
chats(id, assistant_id, title, created_at)
messages(id, chat_id, role, content, created_at)
attachments(id, message_id, filename, mime_type, path)

8. Non-Functional Requirements
	•	Mobile-first (≤640px) ≤1MB CSS/JS bundle.
	•	TTFB ≤500ms (local). Full chat response ≤3s under single-session load.
	•	UTF-8 character encoding.
	•	Python unit tests (PyTest) + lint (ruff). No E2E in v1.
	•	WCAG 2.2 AA accessibility for dark theme.

9. Deployment
	•	docker-compose.yml (services: postgres, flask-api, nginx-spa).
	•	Bind to http://raspberry.local:9000.

10. Risks & Dependencies

Risk	Mitigation
No HTTP encryption	Closed VPN; option to add HTTPS in future
Large files / no limits	Monitor disk; add Nginx limit later
Whisper performance on RPi	Possible offloading transcription to PC or Cloud

11. Roadmap (Next Iterations)
	1.	Streaming responses (SSE)
	2.	Roles & login
	3.	Push notifications (PWA)
	4.	Light/Dark mode switch
	5.	Filtering and searching in history

12. Open Questions (to confirm)
	1.	Do you want a separate “system prompt” field for the assistant?
	2.	How should the thread name be determined (first 60 characters or manually)?

