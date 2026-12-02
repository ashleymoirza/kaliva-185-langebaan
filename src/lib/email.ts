/**
 * Email Service for Kaliva 185
 * Uses nodemailer with SMTP transport.
 */

import nodemailer from 'nodemailer';

interface EmailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

function getConfig(): EmailConfig {
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@kaliva185langebaan.co.za',
  };
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
}

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const config = getConfig();

    if (!config.user || !config.pass) {
      console.warn('SMTP credentials not configured — email not sent');
      return { success: false, error: 'SMTP not configured' };
    }

    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: { user: config.user, pass: config.pass },
    });

    const recipients = Array.isArray(params.to) ? params.to : [params.to];

    const mailOptions: Record<string, unknown> = {
      from: `"Kaliva 185" <${config.from}>`,
      to: recipients.join(', '),
      subject: params.subject,
      html: params.html,
    };

    if (params.attachments && params.attachments.length > 0) {
      mailOptions.attachments = params.attachments.map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType || 'application/octet-stream',
      }));
    }

    const info = await transport.sendMail(mailOptions);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    };
  }
}

/**
 * Get configured admin email recipients.
 */
export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || 'dalavaninvestments@gmail.com,ashleysmoir07@gmail.com';
  return raw.split(',').map((e) => e.trim()).filter(Boolean);
}

/**
 * Get reception email recipient.
 */
export function getReceptionEmail(): string {
  return process.env.RECEPTION_EMAIL || 'reception@clubmykonos.co.za';
}