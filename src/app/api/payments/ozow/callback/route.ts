import { NextRequest, NextResponse } from 'next/server';
import { getOzowConfig, verifyOzowCallback } from '@/lib/payments/ozow';
import { prisma } from '@/lib/prisma';
import { sendBookingNotifications } from '@/lib/bookingNotifications';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const config = await getOzowConfig();

    const callbackData = {
      TransactionId: body.TransactionId,
      Reference: body.Reference,
      Amount: parseFloat(body.Amount),
      CurrencyCode: body.CurrencyCode,
      Status: body.Status as 'Complete' | 'Failed' | 'Cancelled' | 'Pending',
      IsTest: body.IsTest === true || body.IsTest === 'true',
      MerchantKey: config.merchantKey,
      SiteCode: config.apiKey,
      HashCheck: body.HashCheck,
    };

    const isValid = verifyOzowCallback(callbackData, config.apiSecret);

    if (!isValid) {
      console.error('Invalid Ozow callback hash', { reference: callbackData.Reference, transactionId: callbackData.TransactionId });
      return NextResponse.json({ success: false, error: 'Invalid hash' }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: callbackData.Reference },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const payment = await prisma.payment.findFirst({
      where: { bookingId: callbackData.Reference, providerRef: callbackData.TransactionId },
    });

    if (callbackData.Status === 'Complete') {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: callbackData.Reference },
          data: {
            status: 'PAID',
            paymentStatus: 'COMPLETED',
            paymentRef: callbackData.TransactionId,
          },
        }),
        prisma.payment.updateMany({
          where: { bookingId: callbackData.Reference },
          data: {
            status: 'COMPLETED',
            metadata: {
              ...(payment?.metadata as object || {}),
              ozowStatus: 'Complete',
              verifiedAt: new Date().toISOString(),
              isTest: callbackData.IsTest,
              callbackSource: 'server',
            },
          },
        }),
      ]);

      // Fire-and-forget notification sending
      sendBookingNotifications(callbackData.Reference).catch((err) => {
        console.error('Failed to send booking notifications:', err);
      });
    } else if (callbackData.Status === 'Failed' || callbackData.Status === 'Cancelled') {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: callbackData.Reference },
          data: {
            paymentStatus: 'FAILED',
          },
        }),
        prisma.payment.updateMany({
          where: { bookingId: callbackData.Reference },
          data: {
            status: 'FAILED',
            metadata: {
              ...(payment?.metadata as object || {}),
              ozowStatus: callbackData.Status,
              verifiedAt: new Date().toISOString(),
              callbackSource: 'server',
            },
          },
        }),
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Ozow callback handler error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}