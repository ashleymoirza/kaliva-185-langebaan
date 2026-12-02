import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Manage bookings and inquiries for Kaliva 185.',
}

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-primary-950 text-white px-6 py-4">
        <h1 className="text-xl font-display font-light"><span className="text-gold-400">Kaliva 185</span> Admin</h1>
      </header>
      <div className="container-main py-16 text-center">
        <div className="text-5xl mb-4">🛠️</div>
        <h2 className="text-3xl font-display text-gray-950 mb-4">Admin Dashboard Loading</h2>
        <p className="text-gray-500 text-lg max-w-lg mx-auto">The admin interface will be available once the app is deployed and connected to the database.</p>
        <div className="mt-8 grid grid-cols-3 gap-8 max-w-lg mx-auto">
          <div className="bg-primary-100 rounded-xl p-6"><div className="text-3xl font-bold text-primary-700">—</div><div className="text-sm text-primary-600">Total</div></div>
          <div className="bg-gold-200 rounded-xl p-6"><div className="text-3xl font-bold text-gold-700">—</div><div className="text-sm text-gold-600">Paid</div></div>
          <div className="bg-blue-100 rounded-xl p-6"><div className="text-3xl font-bold text-blue-700">—</div><div className="text-sm text-blue-600">Pending</div></div>
        </div>
      </div>
      <div className="border-t border-gray-200 mt-8 pt-8 text-center text-sm text-gray-500">
        Built by <a href="https://businesssimplifier.co.za" className="text-gold-400 hover:text-gold-300">Business Simplifier</a> (AI SaaS)
      </div>
    </main>
  )
}