/**
 * Booking Notification Service
 * Orchestrates invoice generation and email notifications after successful payment.
 */

import { prisma } from '@/lib/prisma';
import { sendEmail, getAdminEmails, getReceptionEmail } from '@/lib/email';
import { generateInvoicePdf, buildInvoiceEmailHtml, buildAdminInvoiceEmailHtml, buildReceptionEmailHtml } from '@/lib/generateInvoice';

export async function sendBookingNotifications(bookingId: string): Promise<{
  customer: { success: boolean; error?: string };
  admins: { success: boolean; error?: string };
  reception: { success: boolean; error?: string };
}> {
  const result = {
    customer: { success: false, error: 'Not attempted' } as { success: boolean; error?: string },
    admins: { success: false, error: 'Not attempted' } as { success: boolean; error?: string },
    reception: { success: false, error: 'Not attempted' } as { success: boolean; error?: string },
  };

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        user: true,
      },
    });

    if (!booking) {
      const err = { success: false, error: `Booking ${bookingId} not found` };
      return { customer: err, admins: err, reception: err };
    }

    const guestName = booking.guestName || booking.user?.name || 'Guest';
    const guestEmail = booking.guestEmail || booking.user?.email || 'guest@example.com';

    const invoiceData = {
      bookingId: booking.id,
      guestName,
      guestEmail,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      totalPrice: booking.totalPrice,
      propertyName: booking.property.name,
      propertyAddress: `${booking.property.address}, ${booking.property.city}`,
    };

    // Generate PDF invoice
    const pdfBytes = await generateInvoicePdf(invoiceData);
    const pdfBytesArray = Buffer.from(pdfBytes as any);

    // Send invoice email to customer
    const customerHtml = buildInvoiceEmailHtml(invoiceData);
    result.customer = await sendEmail({
      to: guestEmail,
      subject: `Booking Confirmed — Kaliva 185 (INV-${booking.id.substring(0, 8).toUpperCase()})`,
      html: customerHtml,
      attachments: [
        {
          filename: `Invoice-${booking.id.substring(0, 8).toUpperCase()}.pdf`,
          content: pdfBytesArray,
          contentType: 'application/pdf',
        },
      ],
    });

    // Send booking alert + invoice to admins
    const adminHtml = buildAdminInvoiceEmailHtml(invoiceData);
    result.admins = await sendEmail({
      to: getAdminEmails(),
      subject: `New Paid Booking — ${guestName} at Kaliva 185`,
      html: adminHtml,
      attachments: [
        {
          filename: `Invoice-${booking.id.substring(0, 8).toUpperCase()}.pdf`,
          content: pdfBytesArray,
          contentType: 'application/pdf',
        },
      ],
    });

    // Send booking alert to reception (no invoice)
    const receptionHtml = buildReceptionEmailHtml(invoiceData);
    result.reception = await sendEmail({
      to: getReceptionEmail(),
      subject: `New Booking — Kaliva 185 (${guestName})`,
      html: receptionHtml,
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    const err = { success: false, error: errMsg };
    return { customer: err, admins: err, reception: err };
  }

  return result;
}