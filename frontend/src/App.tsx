import { Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import Dashboard from '@/pages/Dashboard'
import Chat from '@/pages/Chat'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/chat/:assistantId" element={<Chat />} />
        <Route path="/chat/:assistantId/:chatId" element={<Chat />} />
      </Routes>
      <Toaster />
    </div>
  )
}

export default App