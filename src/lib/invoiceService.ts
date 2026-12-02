/**
 * Invoice Service for Kaliva 185
 * Generates PDF invoices, saves to disk/cloud, and creates Invoice records.
 */
import { prisma } from '@/lib/prisma'
import { generateInvoicePdf, InvoiceData } from '@/lib/generateInvoice'
import { sendEmail } from '@/lib/email'
import fs from 'fs'
import path from 'path'

const INVOICES_DIR = path.join(process.cwd(), 'public', 'invoices')

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function padNum(n: number, len = 6): string {
  return String(n).padStart(len, '0')
}

export async function getNextInvoiceNumber(): Promise<string> {
  const rows = await prisma.$queryRawUnsafe<Array<{ invoiceNumber: string }>>(
    `SELECT "invoiceNumber" FROM "Invoice" ORDER BY "createdAt" DESC LIMIT 1`
  )
  const last = rows[0]
  const nextId = last ? parseInt(last.invoiceNumber.replace('INV-', ''), 10) + 1 : 1
  return `INV-${padNum(nextId)}`
}

export async function createInvoiceForBooking(bookingId: string): Promise<{
  success: boolean
  invoiceUrl?: string
  invoiceNumber?: string
  error?: string
}> {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        user: true,
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    })

    if (!booking) return { success: false, error: `Booking ${bookingId} not found` }

    const guestName = booking.guestName || booking.user?.name || 'Guest'
    const guestEmail = booking.guestEmail || booking.user?.email || ''

    const invoiceData: InvoiceData = {
      bookingId: booking.id,
      guestName,
      guestEmail,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      totalPrice: booking.totalPrice,
      propertyName: booking.property.name,
      propertyAddress: `${booking.property.address}, ${booking.property.city}`,
    }

    // Generate PDF bytes
    const pdfBytes = await generateInvoicePdf(invoiceData)

    // Determine invoice number
    const invoiceNumber = await getNextInvoiceNumber()

    // Save PDF to public/invoices/
    ensureDir(INVOICES_DIR)
    const filename = `invoice-${invoiceNumber}.pdf`
    const filepath = path.join(INVOICES_DIR, filename)
    fs.writeFileSync(filepath, Buffer.from(pdfBytes))
    const pdfUrl = `/invoices/${filename}`

    // Upsert Invoice record via raw SQL
    const existing = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT id FROM "Invoice" WHERE "bookingId" = $1 LIMIT 1`, bookingId
    )
    if (existing[0]) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Invoice" SET "invoiceNumber" = $1, "pdfUrl" = $2, amount = $3, status = 'GENERATED' WHERE "bookingId" = $4`,
        invoiceNumber, pdfUrl, booking.totalPrice, bookingId
      )
    } else {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "Invoice" ("bookingId", "invoiceNumber", "pdfUrl", amount, status) VALUES ($1, $2, $3, $4, 'GENERATED')`,
        bookingId, invoiceNumber, pdfUrl, booking.totalPrice
      )
    }

    return { success: true, invoiceUrl: pdfUrl, invoiceNumber }
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error'
    console.error('Invoice generation error:', errMsg)
    return { success: false, error: errMsg }
  }
}

export async function sendInvoiceEmail(bookingId: string, invoiceUrl: string): Promise<boolean> {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { user: true },
    })
    if (!booking) return false

    const guestEmail = booking.guestEmail || booking.user?.email
    if (!guestEmail) return false

    const guestName = booking.guestName || booking.user?.name || 'Guest'
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kaliva185langebaan.co.za'
    const fullInvoiceUrl = `${siteUrl}${invoiceUrl}`

    await sendEmail({
      to: guestEmail,
      subject: `Your Invoice for Kaliva 185 Booking (INV-${booking.id.substring(0, 8).toUpperCase()})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0d3d2e;">Thank you for your booking!</h1>
          <p>Dear ${guestName},</p>
          <p>Your booking at <strong>Kaliva 185</strong> is confirmed and your invoice is ready.</p>
          <p style="text-align: center; margin: 24px 0;">
            <a href="${fullInvoiceUrl}" style="display: inline-block; background: #0d3d2e; color: white; padding: 12px 32px; text-decoration: none; border-radius: 4px; font-size: 16px;">
              View & Download Invoice
            </a>
          </p>
          <p><strong>Check-in:</strong> ${booking.checkIn.toLocaleDateString?.() || booking.checkIn}<br>
          <strong>Check-out:</strong> ${booking.checkOut.toLocaleDateString?.() || booking.checkOut}<br>
          <strong>Total:</strong> R${booking.totalPrice?.toFixed?.(2) || booking.totalPrice}</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 24px 0;">
          <p style="color: #888; font-size: 12px;">Kaliva 185 — Langebaan, South Africa</p>
        </div>
      `,
    })

    // Mark invoice as sent via raw SQL
    await prisma.$executeRawUnsafe(
      `UPDATE "Invoice" SET "sentAt" = $1, status = 'SENT' WHERE "bookingId" = $2`,
      new Date(), bookingId
    )

    return true
  } catch (error) {
    console.error('Invoice email error:', error)
    return false
  }
}