import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Dashboard',
  description: 'Manage your bookings at Kaliva 185.',
}

export default function UserDashboard() {
  return (
    <main className="min-h-screen bg-gold-50">
      <header className="bg-primary-950 text-white px-6 py-4">
        <h1 className="text-xl font-display font-light"><span className="text-gold-400">Kaliva 185</span> Dashboard</h1>
      </header>
      <div className="container-main py-16 text-center">
        <div className="text-5xl mb-4">🏖️</div>
        <h2 className="text-3xl font-display text-gray-950 mb-4">Your Bookings</h2>
        <p className="text-gray-500 text-lg max-w-lg mx-auto mb-8">Your booking history and invoices will appear here once you have completed a reservation.</p>
        <a href="/booking" className="btn-gold px-8 py-3 inline-block text-lg">Book Your Stay</a>
      </div>
      <div className="border-t border-gray-200 mt-8 pt-8 text-center text-sm text-gray-500">
        Built by <a href="https://businesssimplifier.co.za" className="text-gold-400 hover:text-gold-300">Business Simplifier</a> (AI SaaS)
      </div>
    </main>
  )
}