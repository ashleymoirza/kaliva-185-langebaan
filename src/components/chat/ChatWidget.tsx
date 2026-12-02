'use client'

import { useState } from 'react'

interface ChatMessage {
  role: 'guest' | 'assistant'
  text: string
}

const WELCOME = 'Hi there! 👋 I\'m the Kaliva 185 virtual assistant. Ask me about pricing, availability, amenities, or anything about your stay!'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', text: WELCOME }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'guest', text }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json() as { reply?: string }
      setMessages(prev => [...prev, { role: 'assistant', text: data.reply || 'No response.' }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'I\'m sorry, I\'m having trouble connecting. Please email info@kaliva185.co.za.' }])
    }
    setLoading(false)
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary-600 text-white shadow-xl shadow-primary-500/30 z-50 flex items-center justify-center text-2xl hover:bg-primary-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
        aria-label="Open chat assistant"
      >
        {open ? '✕' : '💬'}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 max-h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-primary-900 text-white p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-lg">🏖️</div>
            <div>
              <p className="text-sm font-semibold">Kaliva 185 Assistant</p>
              <p className="text-[10px] text-primary-200">Ask me anything about your stay</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-white text-lg ml-auto bg-transparent border-0 p-1" aria-label="Close chat">✕</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'guest' ? 'justify-end' : ''}`}>
                <div className={`max-w-[80%] p-2.5 rounded-lg ${
                  msg.role === 'guest'
                    ? 'bg-primary-50 text-primary-800 ml-auto'
                    : 'bg-gray-100 text-gray-800'
                }`}>{msg.text}</div>
              </div>
            ))}
            {loading && (
              <div className="flex">
                <div className="bg-gray-100 text-gray-400 p-2.5 rounded-lg max-w-[80%] animate-fade-in">
                  <span className="animate-pulse">...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 p-2 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') send() }}
              placeholder="Ask a question..."
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={loading}
              aria-label="Chat message"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="btn-primary px-3 py-2 text-sm disabled:opacity-50"
              aria-label="Send message"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  )
}