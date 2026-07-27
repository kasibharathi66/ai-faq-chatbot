// Thin wrapper around the REST API. Requests hit /api/* which Vite proxies
// to the Express server in development.

async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.json()
}

export function sendMessage(message) {
  return request("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  })
}

export function getFaqs() {
  return request("/api/faqs")
}

export function sendFeedback(payload) {
  return request("/api/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getStats() {
  return request("/api/stats")
}
