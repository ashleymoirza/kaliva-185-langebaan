// POST /api/create-payment-intent
// Creates a PENDING booking and returns a sandbox payment URL
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      amount?: number
      guestName?: string
      guestEmail?: string
      checkIn?: string
      checkOut?: string
      guests?: number
    }

    const amount = body.amount || 0
    const guestName = body.guestName || 'Guest'
    const guestEmail = body.guestEmail || ''
    const checkIn = body.checkIn || ''
    const checkOut = body.checkOut || ''
    const guests = body.guests || 2

    if (amount <= 0) {
      return Response.json({ success: false, error: 'Invalid amount' }, { status: 400 })
    }

    // Find the property
    const property = await prisma.property.findFirst({ where: { slug: 'the-6-sleeper' } })
    if (!property) {
      return Response.json({ success: false, error: 'Property not found' }, { status: 404 })
    }

    if (guests > property.maxGuests) {
      return Response.json({ success: false, error: `Maximum ${property.maxGuests} guests allowed` }, { status: 400 })
    }

    // Create a PENDING booking
    const booking = await prisma.booking.create({
      data: {
        propertyId: property.id,
        checkIn: new Date(checkIn + 'T12:00:00'),
        checkOut: new Date(checkOut + 'T12:00:00'),
        guests,
        totalPrice: amount,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        guestName,
        guestEmail,
        source: 'ozow',
      },
    })

    // Generate mock payment URL for sandbox mode
    const mockPaymentUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://kaliva185langebaan.co.za'}/payment/ozow?total=${amount}&bookingId=${booking.id}`

    return Response.json({
      success: true,
      bookingId: booking.id,
      paymentUrl: mockPaymentUrl,
      transactionId: `ozow_sandbox_${Date.now()}`,
      gateway: 'ozow',
      isTest: true,
    })
  } catch (error) {
    console.error('Payment intent error:', error)
    return Response.json({ success: false, error: 'Failed to create payment intent' }, { status: 500 })
  }
}