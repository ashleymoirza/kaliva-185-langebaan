import { NextRequest, NextResponse } from 'next/server';
import { getOzowConfig } from '@/lib/payments/ozow';
import { prisma } from '@/lib/prisma';
import { sendBookingNotifications } from '@/lib/bookingNotifications';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, transactionId, status } = body;

    if (!bookingId || !transactionId || !status) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: bookingId, transactionId, status' },
        { status: 400 }
      );
    }

    if (!['Complete', 'Failed', 'Cancelled', 'Pending'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be: Complete, Failed, Cancelled, or Pending' },
        { status: 400 }
      );
    }

    const config = await getOzowConfig();

    if (config.environment !== 'sandbox') {
      return NextResponse.json(
        { success: false, error: 'Manual verify only available in sandbox mode' },
        { status: 403 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      );
    }

    const payment = await prisma.payment.findFirst({
      where: { bookingId, providerRef: transactionId },
    });

    if (!payment) {
      return NextResponse.json(
        { success: false, error: 'Payment record not found' },
        { status: 404 }
      );
    }

    if (status === 'Complete') {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: bookingId },
          data: {
            status: 'PAID',
            paymentStatus: 'COMPLETED',
            paymentRef: transactionId,
          },
        }),
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            metadata: {
              ...(payment.metadata as object || {}),
              ozowStatus: 'Complete',
              verifiedAt: new Date().toISOString(),
              isTest: true,
              manualVerify: true,
            },
          },
        }),
      ]);

      // Fire-and-forget booking notifications
      sendBookingNotifications(bookingId).catch((err) => {
        console.error('Failed to send booking notifications:', err);
      });
    } else {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: bookingId },
          data: {
            paymentStatus: 'FAILED',
          },
        }),
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED',
            metadata: {
              ...(payment.metadata as object || {}),
              ozowStatus: status,
              verifiedAt: new Date().toISOString(),
              manualVerify: true,
            },
          },
        }),
      ]);
    }

    return NextResponse.json({
      success: true,
      message: `Payment manually marked as ${status} in sandbox mode`,
      bookingId,
      transactionId,
      newStatus: status === 'Complete' ? 'COMPLETED' : 'FAILED',
    });
  } catch (error) {
    console.error('Manual verify error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}