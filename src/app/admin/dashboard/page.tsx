import { Metadata } from 'next'
export const metadata: Metadata = { title: 'Admin Dashboard' }
export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="bg-primary-500 text-white px-6 py-4"><h1 className="text-xl font-semibold">Kaliva 185 <span className="text-secondary-400">Admin</span></h1></header>
      <div className="container-main py-16 text-center">
        <h2 className="text-h2 text-gray-950 mb-4">Admin Dashboard</h2>
        <p className="text-gray-500">CRM and booking management coming soon.</p>
      </div>
    </main>
  )
}
