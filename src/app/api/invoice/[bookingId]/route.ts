import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateInvoicePdf } from '@/lib/generateInvoice';

export async function GET(
  _request: NextRequest,
  { params }: { params: { bookingId: string } }
) {
  try {
    const bookingId = _request.nextUrl.pathname.split('/').pop();

    if (!bookingId) {
      return NextResponse.json({ success: false, error: 'Booking ID required' }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true, user: true },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    if (booking.paymentStatus !== 'COMPLETED') {
      return NextResponse.json({ success: false, error: 'Payment not completed' }, { status: 402 });
    }

    const invoiceData = {
      bookingId: booking.id,
      guestName: booking.guestName || booking.user?.name || 'Guest',
      guestEmail: booking.guestEmail || booking.user?.email || '',
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      totalPrice: booking.totalPrice,
      propertyName: booking.property.name,
      propertyAddress: `${booking.property.address}, ${booking.property.city}`,
    };

    const pdfBytes = await generateInvoicePdf(invoiceData);
    const pdfBlob = Buffer.from(pdfBytes);

    return new NextResponse(pdfBlob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Invoice-${booking.id.substring(0, 8).toUpperCase()}.pdf"`,
        'Content-Length': String(pdfBlob.length),
      },
    });
  } catch (error) {
    console.error('Invoice download error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}