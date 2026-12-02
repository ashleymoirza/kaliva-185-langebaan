'use client'

import Link from 'next/link'

function getSP(name: string, def = ''): string {
  if (typeof window === 'undefined') return def
  const p = new URLSearchParams(window.location.search)
  return p.get(name) || def
}

export default function OzowPaymentPage() {
  const total = getSP('total', '0')
  const checkIn = getSP('checkIn')
  const checkOut = getSP('checkOut')
  const guests = getSP('guests', '2')
  const guestName = getSP('guestName')
  const guestEmail = getSP('guestEmail')

  async function handlePayment() {
    try {
      // Step 1: Create booking via payment-intent endpoint
      const createRes = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(total),
          guestName,
          guestEmail,
          checkIn,
          checkOut,
          guests: Number(guests),
        }),
      })
      const createData = await createRes.json()
      if (!createData.success || !createData.paymentUrl) {
        alert('Failed to initiate booking. ' + (createData.error || ''))
        return
      }

      const bookingId = createData.bookingId

      // Step 2: Initiate Ozow payment
      const ozowRes = await fetch('/api/payments/ozow/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          customerEmail: guestEmail,
          customerFirstName: guestName?.split(' ')[0] || 'Guest',
          customerLastName: guestName?.split(' ').slice(1).join(' ') || '',
        }),
      })
      const ozowData = await ozowRes.json()

      if (ozowData.success && ozowData.paymentUrl) {
        // Sandbox mode: redirect to Ozow payment page
        window.location.href = ozowData.paymentUrl
      } else {
        // Fallback: use the mock URL from create-payment-intent
        window.location.href = createData.paymentUrl
      }
    } catch (e) {
      console.error('Payment error:', e)
      alert('An error occurred during payment initiation. Please try again.')
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container-main py-12">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-3xl font-display font-light text-gray-950 mb-4">Secure Payment</h1>
          <p className="text-gray-500 mb-8">You are being redirected to Ozow to complete your payment of <strong>R{Number(total).toLocaleString('en-ZA')}</strong>.</p>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gold-100 flex items-center justify-center">
                <span className="text-gold-600 text-2xl font-bold">O</span>
              </div>
            </div>
            <h2 className="text-xl font-display text-gray-950 mb-2">Ozow Payment Gateway</h2>
            <p className="text-sm text-gray-500 mb-6">Sandbox Mode — No real payment will be processed.</p>

            <div className="bg-primary-50 rounded-xl p-4 text-left text-sm text-gray-600 mb-6">
              <p className="font-semibold text-gray-800 mb-1">Booking Summary</p>
              <p>Check-in: {checkIn}</p>
              <p>Check-out: {checkOut}</p>
              <p>Guests: {guests}</p>
              <p>Total: R{Number(total).toLocaleString('en-ZA')}</p>
            </div>

            <button
              onClick={handlePayment}
              className="btn-gold w-full text-center text-lg py-4 block cursor-pointer"
            >
              Complete Payment → Ozow
            </button>
            <p className="text-xs text-gray-400 mt-3">In production, this redirects to Ozow hosted payment page.</p>
          </div>

          <div className="mt-8 text-sm text-gray-500">
            Built by <a href="https://businesssimplifier.co.za" className="text-gold-400">Business Simplifier</a> (AI SaaS)
          </div>
        </div>
      </div>
    </main>
  )
}