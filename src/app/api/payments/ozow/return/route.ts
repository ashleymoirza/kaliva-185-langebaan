import { NextRequest, NextResponse } from 'next/server';
import { getOzowConfig, verifyOzowCallback } from '@/lib/payments/ozow';
import { prisma } from '@/lib/prisma';
import { sendBookingNotifications } from '@/lib/bookingNotifications';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const transactionId = searchParams.get('TransactionId');
    const reference = searchParams.get('Reference');
    const status = searchParams.get('Status');
    const hashCheck = searchParams.get('HashCheck');

    if (!transactionId || !reference || !status) {
      return NextResponse.redirect(
        new URL('/booking/error?message=Invalid+payment+return+data', request.url)
      );
    }

    const config = await getOzowConfig();

    const callbackData = {
      TransactionId: transactionId,
      Reference: reference,
      Amount: parseFloat(searchParams.get('Amount') || '0'),
      CurrencyCode: searchParams.get('CurrencyCode') || 'ZAR',
      Status: status as 'Complete' | 'Failed' | 'Cancelled' | 'Pending',
      IsTest: searchParams.get('IsTest') === 'true',
      MerchantKey: config.merchantKey,
      SiteCode: config.apiKey,
      HashCheck: hashCheck || '',
    };

    const isValid = hashCheck ? verifyOzowCallback(callbackData, config.apiSecret) : true;

    if (!isValid) {
      console.error('Invalid Ozow callback hash', { reference, transactionId });
      return NextResponse.redirect(
        new URL('/booking/error?message=Invalid+payment+verification', request.url)
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: reference },
    });

    if (!booking) {
      return NextResponse.redirect(
        new URL('/booking/error?message=Booking+not+found', request.url)
      );
    }

    const payment = await prisma.payment.findFirst({
      where: { bookingId: reference, providerRef: transactionId },
    });

    if (callbackData.Status === 'Complete') {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: reference },
          data: {
            status: 'PAID',
            paymentStatus: 'COMPLETED',
            paymentRef: transactionId,
          },
        }),
        prisma.payment.updateMany({
          where: { bookingId: reference },
          data: {
            status: 'COMPLETED',
            metadata: {
              ...(payment?.metadata as object || {}),
              ozowStatus: 'Complete',
              verifiedAt: new Date().toISOString(),
              isTest: callbackData.IsTest,
            },
          },
        }),
      ]);

      // Fire-and-forget notification sending (redirect happens immediately)
      sendBookingNotifications(reference).catch((err) => {
        console.error('Failed to send booking notifications:', err);
      });

      return NextResponse.redirect(
        new URL(`/booking/confirm/${reference}?environment=${config.environment}`, request.url)
      );
    } else {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: reference },
          data: {
            paymentStatus: 'FAILED',
          },
        }),
        prisma.payment.updateMany({
          where: { bookingId: reference },
          data: {
            status: 'FAILED',
            metadata: {
              ...(payment?.metadata as object || {}),
              ozowStatus: callbackData.Status,
              verifiedAt: new Date().toISOString(),
            },
          },
        }),
      ]);

      return NextResponse.redirect(
        new URL(`/booking/${reference}/failed?reason=${callbackData.Status}`, request.url)
      );
    }
  } catch (error) {
    console.error('Ozow return handler error:', error);
    return NextResponse.redirect(
      new URL('/booking/error?message=Payment+processing+failed', request.url)
    );
  }
}