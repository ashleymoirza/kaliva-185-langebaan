import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const rows = await prisma.$queryRawUnsafe(
      'SELECT i.*, b."guestName", b."checkIn", b."checkOut" FROM "Invoice" i LEFT JOIN "Booking" b ON b.id = i."bookingId" WHERE i."bookingId" = $1 OR i.id = $1 LIMIT 1',
      params.id
    ) as any[];

    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const inv = rows[0];
    return NextResponse.json({
      success: true,
      invoice: {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        pdfUrl: inv.pdfUrl,
        amount: inv.amount,
        status: inv.status,
        sentAt: inv.sentAt,
        createdAt: inv.createdAt,
        bookingId: inv.bookingId,
        guestName: inv.guestName || 'Guest',
        checkIn: inv.checkIn,
        checkOut: inv.checkOut,
      },
    });
  } catch (error) {
    console.error('Invoice detail error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
