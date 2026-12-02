/**
 * Dynamic Pricing Service for Kaliva 185
 *
 * Peak Season (Dec–Mar): R5950/night
 * Off-Peak (Apr–Nov):   R3000/night
 */

export function calculateNightlyRate(date: Date): number {
  const month = date.getMonth(); // 0-11

  // Dec(11), Jan(0), Feb(1), Mar(2) are Peak
  if (month === 11 || month === 0 || month === 1 || month === 2) {
    return 5950;
  }

  return 3000;
}

export function calculateTotalPrice(checkIn: Date, checkOut: Date): number {
  let total = 0;
  const current = new Date(checkIn);

  while (current < checkOut) {
    total += calculateNightlyRate(current);
    current.setDate(current.getDate() + 1);
  }

  return total;
}

export function calculateNightlyRateForRange(checkIn: Date, checkOut: Date): Array<{ date: Date; rate: number; season: 'peak' | 'off-peak' }> {
  const breakdown: Array<{ date: Date; rate: number; season: 'peak' | 'off-peak' }> = [];
  const current = new Date(checkIn);

  while (current < checkOut) {
    const rate = calculateNightlyRate(current);
    breakdown.push({ date: new Date(current), rate, season: getSeason(current) });
    current.setDate(current.getDate() + 1);
  }

  return breakdown;
}

export function getSeason(date: Date): 'peak' | 'off-peak' {
  const month = date.getMonth();
  if (month === 11 || month === 0 || month === 1 || month === 2) {
    return 'peak';
  }
  return 'off-peak';
}