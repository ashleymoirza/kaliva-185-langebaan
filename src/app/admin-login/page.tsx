'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
export default function AdminLoginPage() {
  const router = useRouter()
  const [email] = useState('ashleysmoir07@gmail.com')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!password) { setError('Password is required'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (data.success) { localStorage.setItem('kaliva_token', data.token); router.push('/admin/dashboard') }
      else { setError(data.error || 'Invalid credentials') }
    } catch { setError('Network error. Please try again.') }
    setLoading(false)
  }
  return (
    <main className="min-h-screen bg-neutral-50 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-h2 text-gray-950 mb-2">Admin Login</h1>
          <p className="text-gray-500">Kaliva 185 Administration Panel</p>
        </div>
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <input type="email" value={email} className="input bg-gray-50" readOnly />
            </div>
            <div>
              <label htmlFor="pw" className="label">Password</label>
              <input id="pw" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter admin password" className="input" autoFocus required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full text-center py-3 text-base">{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
        </div>
      </div>
    </main>
  )
}
