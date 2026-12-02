import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Your Quote',
  description: 'Review your quote for Kaliva 185 in Langebaan.',
}

export default function QuotePage({ searchParams }: { searchParams: Record<string, string> }) {
  const checkIn = searchParams.checkIn || ''
  const checkOut = searchParams.checkOut || ''
  const guests = searchParams.guests || '2'
  const total = searchParams.total || ''
  const nights = searchParams.nights || '0'
  const breakdown = searchParams.breakdown || ''

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container-main py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-light text-gray-950 mb-2">Your Quote</h1>
            <p className="text-gray-500">Kaliva 185 — Langebaan, Western Cape</p>
          </div>

          {/* Quote Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-primary-900 text-white p-6 text-center">
              <p className="text-sm text-primary-100 uppercase tracking-wider">Quote</p>
              <p className="text-4xl font-display font-bold mt-2">
                {total ? `R${Number(total).toLocaleString('en-ZA')}` : '—'}
              </p>
              <p className="text-sm text-primary-100 mt-1">{nights} night{nights !== '1' ? 's' : ''}</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Check-in</span>
                <span className="font-medium text-gray-900">{checkIn}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Check-out</span>
                <span className="font-medium text-gray-900">{checkOut}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Guests</span>
                <span className="font-medium text-gray-900">{guests}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Property</span>
                <span className="font-medium text-gray-900">The 6-Sleeper — Entire Apartment</span>
              </div>

              {breakdown.split(',').filter(Boolean).map(line => {
                const [label, amount] = line.split(':')
                return (
                  <div key={label} className="flex justify-between items-center py-1 text-sm text-gray-500">
                    <span>{label}</span>
                    <span>R{Number(amount).toLocaleString('en-ZA')}</span>
                  </div>
                )
              })}

              <div className="border-t-2 border-primary-900 pt-3 flex justify-between items-center text-lg font-display font-semibold">
                <span>Total Due</span>
                <span>{total ? `R${Number(total).toLocaleString('en-ZA')}` : '—'}</span>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-4">Full prepayment required to secure your reservation. Free Cancellation within 24 Hours of Booking.</p>
              <Link href={`/payment/ozow?total=${total}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}
                className="btn-gold w-full text-center text-lg py-4 block">
                Book Now — Secure Payment
              </Link>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-sm text-gray-500">
            Built by <a href="https://businesssimplifier.co.za" className="text-gold-400">Business Simplifier</a> (AI SaaS)
          </div>
        </div>
      </div>
    </main>
  )
}