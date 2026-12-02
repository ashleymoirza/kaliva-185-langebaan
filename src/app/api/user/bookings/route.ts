import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const email = searchParams.get('email');
    const userId = searchParams.get('userId');

    const where: Record<string, unknown> = {};

    if (userId) {
      where.userId = userId;
    } else if (email) {
      const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (user) where.userId = user.id;
      else return NextResponse.json({ success: true, bookings: [] });
    } else {
      return NextResponse.json({ success: false, error: 'Email or userId required' }, { status: 400 });
    }

    const bookings = await prisma.booking.findMany({
      where: where as { userId: string },
      include: { property: { select: { name: true, slug: true } } },
      orderBy: { checkIn: 'desc' },
    });

    return NextResponse.json({
      success: true,
      bookings: bookings.map((b: any) => ({
        id: b.id,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        guests: b.guests,
        totalPrice: b.totalPrice,
        status: b.status,
        paymentStatus: b.paymentStatus,
        propertyName: b.property.name,
        createdAt: b.createdAt,
        canDownloadInvoice: b.paymentStatus === 'COMPLETED',
      })),
    });
  } catch (error) {
    console.error('User bookings error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}