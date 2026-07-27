# AI-Powered FAQ Chatbot

A full-stack, ChatGPT-style FAQ chatbot. The frontend is a **React + Vite** single-page app with a
polished chat interface; the backend is a **Node.js + Express** REST API that answers questions using
keyword matching over a local FAQ knowledge base, with an **optional OpenAI fallback**. Unanswered
questions and user feedback are persisted to JSON files, and a built-in admin dashboard summarizes activity.

---

## Features

- **ChatGPT-style UI** — chat bubbles, avatars, timestamps, animated typing indicator, and auto-scroll.
- **Dark / light mode** — toggle in the header, remembers your preference, respects system settings.
- **Keyword matching engine** — scores each FAQ against the message; returns the best confident match.
- **Optional OpenAI fallback** — if `OPENAI_API_KEY` is set, unmatched questions are answered by OpenAI
  (grounded on your FAQs). Without a key, the bot runs on keyword matching alone.
- **Graceful "no answer" flow** — unanswered questions are saved to `unanswered.json` and the user gets a
  friendly message.
- **Feedback buttons** — 👍 / 👎 on every answer, stored in `feedback.json`.
- **Admin dashboard** — live counts of FAQs, feedback, and unanswered questions, plus recent activity.
- **Clean REST API** — `/api/chat`, `/api/faqs`, `/api/feedback`, `/api/stats`.
- **Zero database required** — all data lives in simple JSON files under `server/data/`.

---

## Tech Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS, lucide-react  |
| Backend  | Node.js, Express, dotenv, cors              |
| Storage  | JSON files (`faqs`, `unanswered`, `feedback`) |
| AI       | OpenAI Chat Completions API (optional)      |

---

## Project Structure

```
ai-faq-chatbot/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/       # Header, ChatWindow, ChatBubble, ChatInput, TypingIndicator, AdminDashboard
│   │   ├── hooks/useTheme.js # dark/light mode
│   │   ├── lib/api.js        # REST client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js        # proxies /api -> Express
│
├── server/                  # Node.js + Express backend
│   ├── data/
│   │   ├── faqs.json         # the FAQ knowledge base
│   │   ├── feedback.json     # thumbs up/down records
│   │   └── unanswered.json   # questions with no match
│   ├── src/
│   │   ├── matcher.js        # keyword matching engine
│   │   ├── openai.js         # optional OpenAI fallback
│   │   └── store.js          # JSON read/write helpers
│   ├── index.js              # Express app + routes
│   └── .env.example
│
├── .env.example
├── .gitignore
├── package.json              # root scripts (runs client + server together)
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** (uses the built-in `fetch` and `--watch`)
- npm (or pnpm / yarn)

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

This installs the root, `server/`, and `client/` dependencies.

### 2. Configure environment (optional)

```bash
cp server/.env.example server/.env
```

Open `server/.env` and add an OpenAI key **only if** you want the AI fallback:

```env
OPENAI_API_KEY=sk-...
```

Leave it blank to run on keyword matching alone — everything still works.

### 3. Run the app

```bash
npm run dev
```

This starts **both** servers concurrently:

- Client (Vite): http://localhost:3000
- API (Express): http://localhost:3001

Open **http://localhost:3000** in your browser.

> The client picks up a `PORT` environment variable if set (handy for hosted
> preview environments) and otherwise runs on port 3000.

> Prefer running them separately? Use `npm run server` and `npm run client` in two terminals.

---

## REST API

Base URL: `http://localhost:3001`

| Method | Endpoint         | Description                                            |
| ------ | ---------------- | ------------------------------------------------------ |
| POST   | `/api/chat`      | Answer a question. Body: `{ "message": "..." }`        |
| GET    | `/api/faqs`      | Return the full FAQ knowledge base                     |
| POST   | `/api/feedback`  | Save feedback. Body: `{ question, answer, rating }`    |
| GET    | `/api/stats`     | Aggregate counts for the admin dashboard               |
| GET    | `/api/health`    | Health check                                           |

### Example: `POST /api/chat`

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"How long does shipping take?"}'
```

```json
{
  "answer": "Standard shipping takes 3-5 business days...",
  "source": "faq",
  "matchedQuestion": "How long does shipping take?",
  "confidence": 0.8,
  "faqId": 4
}
```

The `source` field is one of `faq`, `openai`, or `none`.

---

## Customizing the FAQs

Edit `server/data/faqs.json`. Each entry looks like:

```json
{
  "id": 1,
  "question": "What are your business hours?",
  "answer": "We're open Monday to Friday, 9:00 AM to 6:00 PM (EST).",
  "keywords": ["hours", "open", "time", "when"],
  "category": "General"
}
```

The matcher weights `keywords` most heavily, then overlap with the `question` wording. Add rich keyword
lists for the best results. Restart (or rely on `--watch`) after editing.

---

## Deploying to GitHub

```bash
git init
git add .
git commit -m "Initial commit: AI FAQ chatbot"
git branch -M main
git remote add origin https://github.com/<you>/ai-faq-chatbot.git
git push -u origin main
```

`.env` files are already git-ignored — only `.env.example` is committed.

---

## Notes & Next Steps

- The JSON store is great for demos and small deployments. For production scale, swap `server/src/store.js`
  for a real database.
- To build the client for production: `npm run build` (outputs `client/dist/`). Serve it behind the Express
  API or any static host.

## License

MIT — free to use, modify, and share.
