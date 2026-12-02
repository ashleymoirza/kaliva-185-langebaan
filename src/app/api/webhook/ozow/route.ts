// POST /api/webhook/ozow
// Handles payment status callbacks from Ozow
import { prisma } from '@/lib/prisma'
import { createInvoiceForBooking, sendInvoiceEmail } from '@/lib/invoiceService'

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      transactionId?: string
      status?: string
      bookingId?: string
      amount?: number
      signature?: string
    }

    console.log('Ozow webhook received:', JSON.stringify(body))

    if (!body.transactionId) {
      return Response.json({ success: false, error: 'Missing transactionId' }, { status: 400 })
    }

    const paymentStatus = body.status === 'Complete' ? 'COMPLETED' : 'FAILED'

    if (paymentStatus === 'COMPLETED' && body.bookingId) {
      // Update Booking status
      await prisma.booking.update({
        where: { id: body.bookingId },
        data: { status: 'CONFIRMED', paymentStatus: 'COMPLETED' },
      })

      // Create Payment record
      await prisma.payment.create({
        data: {
          bookingId: body.bookingId,
          amount: body.amount || 0,
          method: 'OZOW',
          status: 'COMPLETED',
          providerRef: body.transactionId,
        },
      })

      console.log()

      // Generate invoice and send email (non-blocking)
      const invResult = await createInvoiceForBooking(body.bookingId)
      if (invResult.success) {
        console.log()
        // Send email with invoice link
        sendInvoiceEmail(body.bookingId, invResult.invoiceUrl!).catch(e =>
          console.error('Invoice email send failed:', e)
        )
      } else {
        console.error()
      }
    }

    return Response.json({ success: true, received: true })
  } catch (error) {
    console.error('Ozow webhook error:', error)
    return Response.json({ success: false, error: 'Webhook processing error' }, { status: 200 })
  }
}

// GET — Ozow may also send redirect callbacks via GET
export async function GET(request: Request) {
  const url = new URL(request.url)
  const status = url.searchParams.get('status')
  const bookingId = url.searchParams.get('bookingId')
  const transactionId = url.searchParams.get('transactionId')

  console.log('Ozow GET callback:', { status, bookingId, transactionId })

  if (status === 'Complete' && bookingId) {
    try {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { status: 'CONFIRMED', paymentStatus: 'COMPLETED' },
      })
      // Generate invoice in background
      createInvoiceForBooking(bookingId).catch(function(e: any) { console.error('Invoice gen failed:', e) })
    } catch { /* ignore if booking not found */ }
  }

  return Response.redirect((process.env.NEXT_PUBLIC_SITE_URL || 'https://kaliva185langebaan.co.za') + '/login?paid=true&bookingId=' + bookingId)
}
