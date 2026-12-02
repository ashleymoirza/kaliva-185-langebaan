import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const invoices = await prisma.$queryRawUnsafe(
      'SELECT i.*, b."guestName", b."checkIn", b."checkOut", b."totalPrice", b.status AS "bookingStatus" FROM "Invoice" i LEFT JOIN "Booking" b ON b.id = i."bookingId" ORDER BY i."createdAt" DESC'
    ) as any[];

    return NextResponse.json({
      success: true,
      invoices: (invoices as any[]).map(function(inv: any) {
        return {
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          pdfUrl: inv.pdfUrl,
          amount: inv.amount,
          status: inv.status,
          sentAt: inv.sentAt,
          createdAt: inv.createdAt,
          booking: {
            id: inv.bookingId,
            guestName: inv.guestName,
            checkIn: inv.checkIn,
            checkOut: inv.checkOut,
            totalPrice: inv.totalPrice,
            bookingStatus: inv.bookingStatus,
          },
        };
      }),
    });
  } catch (error) {
    console.error('Invoices API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
