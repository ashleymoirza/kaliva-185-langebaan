import { z } from 'zod';
import { getPaymentEnvironment } from '@/lib/settings';

export const ozowConfigSchema = z.object({
  apiKey: z.string().min(1),
  apiSecret: z.string().min(1),
  merchantKey: z.string().min(1),
  siteCode: z.string().min(1),
  privateKey: z.string().min(1),
  environment: z.enum(['sandbox', 'production']),
  returnUrl: z.string().url(),
  callbackUrl: z.string().url(),
});

export type OzowConfig = z.infer<typeof ozowConfigSchema>;

export async function getOzowConfig(): Promise<OzowConfig> {
  const environment = await getPaymentEnvironment();
  const config = {
    apiKey: process.env.OZOW_API_KEY!,
    apiSecret: process.env.OZOW_API_SECRET!,
    merchantKey: process.env.OZOW_MERCHANT_KEY!,
    siteCode: process.env.OZOW_SITE_CODE!,
    privateKey: process.env.OZOW_PRIVATE_KEY!,
    environment,
    returnUrl: process.env.OZOW_RETURN_URL!,
    callbackUrl: process.env.OZOW_CALLBACK_URL!,
  };

  return ozowConfigSchema.parse(config);
}

export function getOzowBaseUrl(environment: 'sandbox' | 'production'): string {
  return environment === 'production'
    ? 'https://api.ozow.com'
    : 'https://stagingapi.ozow.com';
}

import crypto from 'node:crypto';

export function generateOzowSignature(
  data: string,
  apiSecret: string
): string {
  return crypto
    .createHmac('sha512', apiSecret)
    .update(data)
    .digest('base64');
}

export interface OzowPaymentRequest {
  amount: number;
  currencyCode: string;
  reference: string;
  returnUrl: string;
  callbackUrl: string;
  customerEmail: string;
  customerFirstName: string;
  customerLastName: string;
  isTest: boolean;
  merchantKey: string;
}

export interface OzowPaymentResponse {
  success: boolean;
  url?: string;
  error?: string;
  paymentUrl?: string;
  transactionId?: string;
}

// Ozow "Generate the hash check": SHA-512 (hex, uppercase) of the concatenated
// fields in the fixed order, with the PrivateKey appended last.
function generateHashCheck(fields: {
  siteCode: string;
  countryCode: string;
  currencyCode: string;
  amount: string;
  transactionReference: string;
  bankReference: string;
  isTest: boolean;
  privateKey: string;
}): string {
  const str =
    fields.siteCode +
    fields.countryCode +
    fields.currencyCode +
    fields.amount +
    fields.transactionReference +
    fields.bankReference +
    fields.isTest.toString() +
    fields.privateKey;
  return crypto.createHash('sha512').update(str, 'utf8').digest('hex').toUpperCase();
}

export async function initiateOzowPayment(
  request: OzowPaymentRequest
): Promise<OzowPaymentResponse> {
  const config = await getOzowConfig();
  const baseUrl = getOzowBaseUrl(config.environment);

  const amountStr = request.amount.toFixed(2);
  const transactionReference = request.reference.slice(0, 50);
  const bankReference = 'KALIVA185';

  const hashCheck = generateHashCheck({
    siteCode: config.siteCode,
    countryCode: 'ZA',
    currencyCode: request.currencyCode,
    amount: amountStr,
    transactionReference,
    bankReference,
    isTest: request.isTest,
    privateKey: config.privateKey,
  });

  const payload = {
    SiteCode: config.siteCode,
    CountryCode: 'ZA',
    CurrencyCode: request.currencyCode,
    Amount: amountStr,
    TransactionReference: transactionReference,
    BankReference: bankReference,
    IsTest: request.isTest,
    HashCheck: hashCheck,
    SuccessUrl: request.returnUrl,
    CancelUrl: request.returnUrl,
    ErrorUrl: request.returnUrl,
    NotifyUrl: request.callbackUrl,
    CustomerEmail: request.customerEmail,
  };

  const jsonPayload = JSON.stringify(payload);

  try {
    const response = await fetch(`${baseUrl}/postpaymentrequest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ApiKey': config.apiKey,
      },
      body: jsonPayload,
    });

    const data = await response.json() as { url?: string; paymentRequestId?: string; errorMessage?: string };

    if (data.errorMessage) {
      return { success: false, error: data.errorMessage };
    }

    if (!response.ok || !data.url) {
      return { success: false, error: data.errorMessage || `Ozow rejected the request (HTTP ${response.status})` };
    }

    return {
      success: true,
      url: data.url,
      paymentUrl: data.url,
      transactionId: data.paymentRequestId,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

export interface OzowCallbackData {
  TransactionId: string;
  Reference: string;
  Amount: number;
  CurrencyCode: string;
  Status: 'Complete' | 'Failed' | 'Cancelled' | 'Pending';
  IsTest: boolean;
  MerchantKey: string;
  SiteCode: string;
  HashCheck: string;
}

export function verifyOzowCallback(
  callbackData: OzowCallbackData,
  apiSecret: string
): boolean {
  const { HashCheck, ...data } = callbackData;
  const sortedKeys = Object.keys(data).sort();
  const dataString = sortedKeys.map(key => `${key}=${data[key as keyof typeof data]}`).join('&');
  const expectedHash = generateOzowSignature(dataString, apiSecret);
  return expectedHash === HashCheck;
}