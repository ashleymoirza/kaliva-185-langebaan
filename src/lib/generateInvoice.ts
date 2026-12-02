/**
 * Invoice Generator for Kaliva 185
 * Uses pdf-lib to create PDF invoice documents.
 */

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { calculateNightlyRateForRange } from '@/lib/pricing';

export interface InvoiceData {
  bookingId: string;
  guestName: string;
  guestEmail: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalPrice: number;
  propertyName: string;
  propertyAddress: string;
}

export async function generateInvoicePdf(data: InvoiceData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const fontSize = (size: number) => ({ size, font });
  const boldSize = (size: number) => ({ size, font: fontBold });

  // Colors
  const darkGreen = rgb(0.05, 0.24, 0.18); // Kaliva brand green
  const dark = rgb(0.15, 0.15, 0.15);
  const light = rgb(0.5, 0.5, 0.5);
  const white = rgb(1, 1, 1);
  const bgLight = rgb(0.95, 0.95, 0.95);

  let y = height - 60;

  // Header
  page.drawText('KALIVA 185', { x: 50, y, ...boldSize(28), color: darkGreen });
  y -= 12;
  page.drawText('Langebaan, South Africa', { x: 50, y, ...fontSize(10), color: light });
  y -= 30;

  // Invoice title
  page.drawText('TAX INVOICE', { x: 50, y, ...boldSize(20), color: dark });
  y -= 6;
  page.drawText(`Invoice #: INV-${data.bookingId.substring(0, 8).toUpperCase()}`, { x: 50, y, ...fontSize(10), color: light });
  y -= 6;
  page.drawText(`Date: ${new Date().toLocaleDateString('en-ZA', { dateStyle: 'long' })}`, { x: 50, y, ...fontSize(10), color: light });
  y -= 30;

  // Divider
  y -= 1;
  page.drawRectangle({ x: 50, y, width: width - 100, height: 1, color: darkGreen });
  y -= 24;

  // Guest details section
  page.drawText('GUEST DETAILS', { x: 50, y, ...boldSize(14), color: darkGreen });
  y -= 20;
  const guestLines = [
    `Name: ${data.guestName}`,
    `Email: ${data.guestEmail}`,
    `Guests: ${data.guests}`,
  ];
  for (const line of guestLines) {
    page.drawText(line, { x: 50, y, ...fontSize(10), color: dark });
    y -= 16;
  }
  y -= 14;

  // Booking details section
  page.drawText('BOOKING DETAILS', { x: 50, y, ...boldSize(14), color: darkGreen });
  y -= 20;
  const bookingLines = [
    `Property: ${data.propertyName}`,
    `Address: ${data.propertyAddress}`,
    `Check-in: ${data.checkIn.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`,
    `Check-out: ${data.checkOut.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`,
    `Nights: ${Math.ceil((data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60 * 24))}`,
  ];
  for (const line of bookingLines) {
    page.drawText(line, { x: 50, y, ...fontSize(10), color: dark });
    y -= 16;
  }
  y -= 14;

  // Pricing breakdown
  page.drawText('PRICE BREAKDOWN', { x: 50, y, ...boldSize(14), color: darkGreen });
  y -= 20;

  // Table header
  const colX = [50, 280, 380, 480];
  const colW = [220, 100, 100, 90];
  const headers = ['Date', 'Season', 'Rate', ''];
  page.drawRectangle({ x: colX[0], y: y - 4, width: width - 100, height: 18, color: darkGreen });

  // White header text - draw on green bar
  let currentX = colX[0];
  for (let i = 0; i < headers.length; i++) {
    page.drawText(headers[i], { x: currentX + 8, y: y - 2, ...fontSize(9), color: white });
    currentX += colW[i] + 10;
  }

  y -= 24;

  // Rate breakdown rows
  const breakdown = calculateNightlyRateForRange(data.checkIn, data.checkOut);
  for (const entry of breakdown) {
    const dateStr = entry.date.toLocaleDateString('en-ZA', { month: 'short', day: 'numeric', year: '2-digit' });
    const seasonStr = entry.season === 'peak' ? 'Peak' : 'Off-Peak';
    const rateStr = `R ${entry.rate.toLocaleString('en-ZA')}`;

    page.drawText(dateStr, { x: 58, y, ...fontSize(9), color: dark });
    page.drawText(seasonStr, { x: 288, y, ...fontSize(9), color: light });
    page.drawText(rateStr, { x: 388, y, ...fontSize(9), color: dark });

    y -= 14;
  }

  y -= 10;

  // Total
  page.drawRectangle({ x: 380, y: y - 4, width: 165, height: 24, color: darkGreen });
  page.drawText('TOTAL:', { x: 390, y: y + 4, ...boldSize(11), color: white });
  page.drawText(`R ${data.totalPrice.toLocaleString('en-ZA')}`, { x: 460, y: y + 4, ...boldSize(11), color: white });

  y -= 50;

  // Footer
  page.drawText('Payment Status: Paid', { x: 50, y, ...boldSize(10), color: darkGreen });
  y -= 16;
  page.drawText('Thank you for choosing Kaliva 185 for your stay in Langebaan!', { x: 50, y, ...fontSize(10), color: dark });
  y -= 30;

  // Footer note
  page.drawRectangle({ x: 0, y: 0, width, height: 40, color: bgLight });
  page.drawText('Kaliva 185 | 185 Beach Road, Langebaan, Western Cape, South Africa', { x: 50, y: 14, ...fontSize(8), color: light });
  page.drawText('Powered by Business Simplifier', { x: width - 200, y: 14, ...fontSize(8), color: light });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
}

export function buildInvoiceEmailHtml(data: InvoiceData): string {
  const nights = Math.ceil((data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60 * 24));

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; color: #2a2a2a; }
    .header { background: linear-gradient(135deg, #0d3d2e, #1a5c47); color: white; padding: 20px; text-align: center; }
    .header h1 { margin: 0; font-size: 26px; }
    .content { padding: 20px; }
    .detail { margin: 16px 0; padding: 12px; background: #f5f5f5; border-radius: 6px; }
    .detail h3 { margin: 0 0 8px; color: #0d3d2e; }
    .detail p { margin: 4px 0; }
    .total { font-size: 18px; font-weight: bold; color: #0d3d2e; }
    .footer { text-align: center; color: #888; font-size: 12px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Booking Confirmed</h1>
    <p>Kaliva 185 — Langebaan</p>
  </div>
  <div class="content">
    <p>Dear ${data.guestName},</p>
    <p>Your payment has been received and your booking is confirmed. Below are your booking details and invoice.</p>

    <div class="detail">
      <h3>Booking Summary</h3>
      <p><strong>Property:</strong> ${data.propertyName}</p>
      <p><strong>Check-in:</strong> ${data.checkIn.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><strong>Check-out:</strong> ${data.checkOut.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><strong>Guests:</strong> ${data.guests}</p>
      <p><strong>Nights:</strong> ${nights}</p>
    </div>

    <div class="detail">
      <h3>Price Breakdown</h3>
      ${calculateNightlyRateForRange(data.checkIn, data.checkOut).map(e =>
        `<p>${e.date.toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })} (${e.season === 'peak' ? 'Peak' : 'Off-Peak'}) — R ${e.rate.toLocaleString('en-ZA')}</p>`
      ).join('')}
      <p class="total">Total Paid: R ${data.totalPrice.toLocaleString('en-ZA')}</p>
    </div>

    <p>Your invoice is attached as a PDF for your records. Please contact us if you have any questions.</p>

    <p>We look forward to hosting you!</p>
    <p><strong>The Kaliva 185 Team</strong></p>
  </div>
  <div class="footer">
    <p>Kaliva 185 | 185 Beach Road, Langebaan, Western Cape | Powered by Business Simplifier</p>
  </div>
</body>
</html>`;
}

export function buildAdminInvoiceEmailHtml(data: InvoiceData): string {
  const nights = Math.ceil((data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60 * 24));

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; }
    .header { background: #0d3d2e; color: white; padding: 15px; }
    .content { padding: 15px; }
    .detail { background: #f5f5f5; padding: 10px; margin: 10px 0; }
    .label { color: #666; font-size: 12px; }
    .value { font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h2>New Paid Booking — Kaliva 185</h2>
  </div>
  <div class="content">
    <p>A new booking has been paid and confirmed.</p>
    <div class="detail">
      <p><span class="label">Guest:</span> <span class="value">${data.guestName}</span> (${data.guestEmail})</p>
      <p><span class="label">Booking ID:</span> ${data.bookingId}</p>
      <p><span class="label">Check-in:</span> ${data.checkIn.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><span class="label">Check-out:</span> ${data.checkOut.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><span class="label">Nights:</span> ${nights}</p>
      <p><span class="label">Guests:</span> ${data.guests}</p>
      <p><span class="label">Total Paid:</span> <strong>R ${data.totalPrice.toLocaleString('en-ZA')}</strong></p>
    </div>
    <p>The invoice PDF is attached.</p>
  </div>
</body>
</html>`;
}

export function buildReceptionEmailHtml(data: InvoiceData): string {
  const nights = Math.ceil((data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60 * 24));

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; }
    .header { background: #0d3d2e; color: white; padding: 15px; }
    .content { padding: 15px; }
    .detail { background: #f5f5f5; padding: 10px; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h2>New Booking Alert — Kaliva 185</h2>
  </div>
  <div class="content">
    <p>A new booking has been confirmed for the following dates:</p>
    <div class="detail">
      <p><strong>Guest:</strong> ${data.guestName}</p>
      <p><strong>Email:</strong> ${data.guestEmail}</p>
      <p><strong>Check-in:</strong> ${data.checkIn.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><strong>Check-out:</strong> ${data.checkOut.toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p><strong>Nights:</strong> ${nights}</p>
      <p><strong>Guests:</strong> ${data.guests}</p>
    </div>
    <p>Please prepare the property for the guest's arrival.</p>
  </div>
</body>
</html>`;
}