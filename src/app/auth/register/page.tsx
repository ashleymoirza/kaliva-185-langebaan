'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[a-z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' }
  if (score <= 3) return { score: 2, label: 'Fair', color: 'bg-amber-500' }
  if (score <= 5) return { score: 3, label: 'Good', color: 'bg-secondary-500' }
  return { score: 4, label: 'Strong', color: 'bg-emerald-500' }
}

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [agreeToPolicy, setAgreeToPolicy] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const strength = password ? passwordStrength(password) : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!agreeToPolicy) {
      setError('You must agree to the Privacy Policy.')
      return
    }

    setLoading(true)
    const result = await register({ name, email, password, phone: phone || undefined })
    setLoading(false)

    if (result.success) {
      router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}`)
    } else {
      setError(result.error || 'Registration failed. Please try again.')
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary-500 font-semibold text-xl mb-6">
            <span className="w-10 h-10 rounded-xl bg-secondary-500 flex items-center justify-center text-white font-bold">K</span>
            Kaliva 185
          </Link>
          <h1 className="text-h2 text-gray-950 mb-2">Create Account</h1>
          <p className="text-gray-500">Join us and start booking your perfect getaway.</p>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="label">Full Name <span className="text-red-500">*</span></label>
              <input id="name" type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="John Doe" className="input" autoComplete="name" required />
            </div>

            <div>
              <label htmlFor="email" className="label">Email Address <span className="text-red-500">*</span></label>
              <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" className="input" autoComplete="email" required />
            </div>

            <div>
              <label htmlFor="password" className="label">Password <span className="text-red-500">*</span></label>
              <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Min. 8 characters" className="input" autoComplete="new-password" required />
              {strength && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength.score ? strength.color : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">{strength.label}</p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm Password <span className="text-red-500">*</span></label>
              <input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password" className={`input ${confirmPassword && password !== confirmPassword ? 'input-error' : ''}`}
                autoComplete="new-password" required />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone Number</label>
              <input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="+27 82 123 4567" className="input" autoComplete="tel" />
            </div>

            <div className="flex items-start gap-3 pt-2">
              <input
                id="agreePolicy"
                type="checkbox"
                checked={agreeToPolicy}
                onChange={e => setAgreeToPolicy(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-secondary-500 focus:ring-secondary-500"
              />
              <label htmlFor="agreePolicy" className="text-sm text-gray-600">
                I agree to the{' '}
                <Link href="/popia" className="text-secondary-500 hover:text-secondary-600 font-medium underline" target="_blank">
                  Privacy Policy (POPIA)
                </Link>
              </label>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full text-center py-3 text-base mt-2">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-secondary-500 hover:text-secondary-600 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}