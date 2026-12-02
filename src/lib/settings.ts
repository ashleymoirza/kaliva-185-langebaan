import { prisma } from '@/lib/prisma';

export async function getSetting(key: string): Promise<string | null> {
  const setting = await prisma.setting.findUnique({
    where: { key },
  });
  return setting?.value || null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function getPaymentEnvironment(): Promise<'sandbox' | 'production'> {
  const env = await getSetting('payment.environment');
  return (env as 'sandbox' | 'production') || 'sandbox';
}

export async function setPaymentEnvironment(env: 'sandbox' | 'production'): Promise<void> {
  await setSetting('payment.environment', env);
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const settings = await prisma.setting.findMany();
  return settings.reduce((acc: Record<string, string>, s: { key: string; value: string }) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, string>);
}