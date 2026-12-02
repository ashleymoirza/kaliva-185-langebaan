import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Invoice — Kaliva 185',
  description: 'View and download invoice.',
}

export default async function InvoicePage({ params }: { params: { id: string } }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://kaliva185langebaan.co.za'
  const res = await fetch(site + '/api/admin/invoices/' + params.id)
  const data = await res.json()

  if (!data.success) {
    return (
      <main className="min-h-screen bg-white px-6 py-16 text-center">
        <div className="text-6xl mb-4">{'\u2601'}</div>
        <h1 className="text-2xl font-bold mb-2">Invoice Not Found</h1>
        <p className="text-gray-500 mb-6">{data.error || 'No invoice exists for this booking.'}</p>
        <Link href="/admin" className="text-primary-900 underline">Back to Dashboard</Link>
      </main>
    )
  }

  const inv = data.invoice
  const fmt = (n: number) => 'R' + n.toLocaleString('en-ZA', { minimumFractionDigits: 2 })

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-primary-950 text-white px-6 py-4">
        <h1 className="text-xl font-display font-light"><span className="text-gold-400">Kaliva 185</span> Invoice</h1>
      </header>
      <div className="container-main py-8 px-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Invoice {inv.invoiceNumber}</h2>
          <a href={inv.pdfUrl} className="inline-block bg-primary-950 text-white px-6 py-2 rounded font-medium hover:bg-primary-800" target="_blank">Download PDF</a>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <span className={'inline-block px-3 py-1 rounded text-sm font-medium ' + (inv.status === 'SENT' ? 'bg-green-100 text-white' : inv.status === 'GENERATED' ? 'bg-blue-100 text-white' : 'bg-gray-200 text-black')}>{inv.status}</span>
            {inv.sentAt ? (<span className="text-xs text-gray-400 ml-2">Sent {new Date(inv.sentAt).toLocaleDateString('en-ZA', { dateStyle: 'long' })}</span>) : null}
          </div>
          <table className="w-full mt-4">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="text-left py-2 text-xs text-gray-500 uppercase">Booking</th>
                <th className="text-left py-2 text-xs text-gray-500 uppercase">Guest</th>
                <th className="text-left py-2 text-xs text-gray-500 uppercase">Dates</th>
                <th className="text-right py-2 text-xs text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-3 text-sm">{inv.bookingId?.substring(0, 12) || '\u2014'}</td>
                <td className="py-3 text-sm">{inv.guestName || '\u2014'}</td>
                <td className="py-3 text-sm">{inv.checkIn} – {inv.checkOut}</td>
                <td className="py-3 text-sm text-right font-medium">{fmt(inv.amount)}</td>
              </tr>
            </tbody>
          </table>
          <div className="flex justify-end mt-6 pt-4 border-t border-gray-300">
            <div className="text-lg font-bold">Total: {fmt(inv.amount)}</div>
          </div>
        </div>
        <div className="mt-6">
          <Link href="/admin" className="text-primary-900 underline text-sm">&larr; Back to Dashboard</Link>
        </div>
      </div>
    </main>
  )
}
