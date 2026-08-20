# XYZ AI School Assistant — Backend

## Quick Start

```bash
cd backend
npm install
npm run dev
```

The server starts on `http://localhost:5000`.

## Demo Users

| Username    | Role      | Display Name       |
|-------------|-----------|-------------------|
| rahul       | student   | Rahul Sharma       |
| priya_s     | student   | Priya Patel        |
| arjun       | student   | Arjun Reddy        |
| mr_sharma   | parent    | Mr. Vikram Sharma  |
| ms_priya    | teacher   | Ms. Priya Nair     |
| dr_singh    | principal | Dr. Harpreet Singh |

## API Endpoints

### Auth
- `POST /api/auth/login` — Login with username
- `GET  /api/auth/me` — Get current user (requires token)
- `GET  /api/auth/users` — List demo users

### Chat
- `POST /api/chat/message` — Send a message
- `GET  /api/chat/history/:sessionId` — Get chat history
- `GET  /api/chat/languages` — List supported languages

### Escalation
- `POST /api/escalation/create` — Create escalation
- `GET  /api/escalation/my` — My escalations
- `GET  /api/escalation/pending` — Pending (teacher/principal)
- `PUT  /api/escalation/:id/resolve` — Resolve escalation

### Socket Events
- `chat-message` — Send message (with history)
- `chat-response` — Receive AI response
- `escalate` — Create escalation
- `typing` — Typing indicator

## Mock Mode

Without an OpenAI API key, the system runs in **mock mode** with intelligent pre-built responses for attendance, grades, fees, timetable, events, and more.
