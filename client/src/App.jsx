import { useState } from "react"
import Header from "./components/Header.jsx"
import ChatWindow from "./components/ChatWindow.jsx"
import AdminDashboard from "./components/AdminDashboard.jsx"
import { useTheme } from "./hooks/useTheme.js"

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [view, setView] = useState("chat")

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col bg-background">
      <Header theme={theme} onToggleTheme={toggleTheme} view={view} onChangeView={setView} />
      {view === "chat" ? <ChatWindow /> : <AdminDashboard />}
    </div>
  )
}
