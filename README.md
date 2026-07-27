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

Contributions are welcome! Feel free to fork this repository and submit pull requests.

##  License

This project is licensed under the MIT License.

##  Author

Kasi Bharathi K











