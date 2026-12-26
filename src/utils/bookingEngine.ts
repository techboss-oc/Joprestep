import type {
  Booking,
  CurrencyCode,
  HotelSettings,
  Room,
  SpecialOffer,
} from '../types/hotel';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; rateFromNGN: number; locale: string }
> = {
  NGN: { symbol: '₦', rateFromNGN: 1, locale: 'en-NG' },
  USD: { symbol: '$', rateFromNGN: 1 / 1600, locale: 'en-US' },
  GBP: { symbol: '£', rateFromNGN: 1 / 2050, locale: 'en-GB' },
  EUR: { symbol: '€', rateFromNGN: 1 / 1750, locale: 'de-DE' },
};

export function formatCurrency(amountInNGN: number, currency: CurrencyCode = 'NGN'): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.NGN;
  const converted = Math.round(amountInNGN * meta.rateFromNGN);
  return `${meta.symbol}${converted.toLocaleString(meta.locale)}`;
}

export function sanitizeText(value: string, maxLen = 500): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function parseISODate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseISODate(checkIn);
  const end = parseISODate(checkOut);
  if (!start || !end) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.round(diffMs / 86400000));
}

export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const a1 = parseISODate(startA);
  const a2 = parseISODate(endA);
  const b1 = parseISODate(startB);
  const b2 = parseISODate(endB);
  if (!a1 || !a2 || !b1 || !b2) return false;
  return a1.getTime() < b2.getTime() && b1.getTime() < a2.getTime();
}

export function getAvailableUnitsForRoom(
  room: Room,
  bookings: Booking[],
  checkIn: string,
  checkOut: string,
): number {
  if (room.status !== 'available') return 0;
  if (calculateNights(checkIn, checkOut) <= 0) return room.totalUnits;

  const activeBookings = bookings.filter(
    (b) =>
      b.roomId === room.id &&
      b.status !== 'cancelled' &&
      b.status !== 'checked_out' &&
      datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut),
  );

  const bookedUnits = activeBookings.reduce((sum, b) => sum + (b.roomsCount || 1), 0);
  return Math.max(0, room.totalUnits - bookedUnits);
}

export interface PricingBreakdown {
  nights: number;
  weekdayNights: number;
  weekendNights: number;
  baseRoomCost: number;
  weekendAdjustment: number;
  seasonalAdjustment: number;
  extraGuestCharges: number;
  subtotal: number;
  discountAmount: number;
  appliedPromoCode: string | null;
  vatAmount: number;
  serviceChargeAmount: number;
  taxesAndFees: number;
  totalAmount: number;
  depositAmount: number;
  balanceDue: number;
}

export function calculateBookingPrice(params: {
  room: Room;
  checkIn: string;
  checkOut: string;
  roomsCount: number;
  adults: number;
  children: number;
  settings: HotelSettings;
  promoCode?: string;
  offers?: SpecialOffer[];
}): PricingBreakdown {
  const { room, checkIn, checkOut, roomsCount, adults, settings, promoCode, offers = [] } = params;
  const nights = calculateNights(checkIn, checkOut);
  const safeRooms = Math.max(1, Math.min(20, roomsCount));

  if (nights <= 0) {
    return {
      nights: 0,
      weekdayNights: 0,
      weekendNights: 0,
      baseRoomCost: 0,
      weekendAdjustment: 0,
      seasonalAdjustment: 0,
      extraGuestCharges: 0,
      subtotal: 0,
      discountAmount: 0,
      appliedPromoCode: null,
      vatAmount: 0,
      serviceChargeAmount: 0,
      taxesAndFees: 0,
      totalAmount: 0,
      depositAmount: 0,
      balanceDue: 0,
    };
  }

  const startDate = parseISODate(checkIn)!;
  let weekdayNights = 0;
  let weekendNights = 0;

  for (let i = 0; i < nights; i++) {
    const day = new Date(startDate.getTime() + i * 86400000).getUTCDay();
    // Friday (5) and Saturday (6) count as weekend nights
    if (day === 5 || day === 6) {
      weekendNights += 1;
    } else {
      weekdayNights += 1;
    }
  }

  const baseRoomCost = room.nightlyRate * nights * safeRooms;
  const weekendMultiplier = Math.max(1, room.weekendRateMultiplier || 1);
  const weekendAdjustment = Math.round(
    weekendNights * room.nightlyRate * (weekendMultiplier - 1) * safeRooms,
  );

  const seasonalMultiplier = Math.max(1, settings.seasonalMultiplier || 1);
  const preSeasonal = baseRoomCost + weekendAdjustment;
  const seasonalAdjustment = Math.round(preSeasonal * (seasonalMultiplier - 1));

  // Extra adult charges when adults exceed 2 per room
  const includedAdults = safeRooms * 2;
  const extraAdults = Math.max(0, adults - includedAdults);
  const extraGuestCharges = extraAdults * (room.extraGuestFee || 0) * nights;

  const subtotal = preSeasonal + seasonalAdjustment + extraGuestCharges;

  let discountAmount = 0;
  let appliedPromoCode: string | null = null;
  const normalizedCode = (promoCode || '').trim().toUpperCase();
  if (normalizedCode) {
    const matchedOffer = offers.find(
      (o) => o.active && o.promoCode.trim().toUpperCase() === normalizedCode,
    );
    if (matchedOffer && matchedOffer.discountPercent > 0) {
      discountAmount = Math.round((subtotal * matchedOffer.discountPercent) / 100);
      appliedPromoCode = matchedOffer.promoCode.trim().toUpperCase();
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const vatAmount = Math.round((discountedSubtotal * settings.vatPercent) / 100);
  const serviceChargeAmount = Math.round(
    (discountedSubtotal * settings.serviceChargePercent) / 100,
  );
  const taxesAndFees = vatAmount + serviceChargeAmount;
  const totalAmount = discountedSubtotal + taxesAndFees;
  const depositAmount = Math.round((totalAmount * settings.depositPercent) / 100);
  const balanceDue = Math.max(0, totalAmount - depositAmount);

  return {
    nights,
    weekdayNights,
    weekendNights,
    baseRoomCost,
    weekendAdjustment,
    seasonalAdjustment,
    extraGuestCharges,
    subtotal,
    discountAmount,
    appliedPromoCode,
    vatAmount,
    serviceChargeAmount,
    taxesAndFees,
    totalAmount,
    depositAmount,
    balanceDue,
  };
}

export function generateBookingReference(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `JPH-${y}${m}${d}-${suffix}`;
}

export function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${num}`;
}

export function getDefaultDates(): { checkIn: string; checkOut: string } {
  const now = new Date();
  const inDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const outDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 3));
  const fmt = (dt: Date) => dt.toISOString().slice(0, 10);
  return { checkIn: fmt(inDate), checkOut: fmt(outDate) };
}

export function validateBookingInput(input: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  roomsCount: number;
}): string | null {
  if (!input.guestName || input.guestName.trim().length < 2) {
    return 'Please enter the primary guest full name.';
  }
  if (!isValidEmail(input.guestEmail)) {
    return 'Please enter a valid email address for booking confirmation.';
  }
  if (!input.guestPhone || input.guestPhone.trim().length < 6) {
    return 'Please provide a contact phone number.';
  }
  const nights = calculateNights(input.checkIn, input.checkOut);
  if (nights < 1) {
    return 'Check-out date must be at least one night after check-in.';
  }
  if (nights > 90) {
    return 'For extended stays over 90 nights, please contact our corporate desk.';
  }
  if (input.adults < 1 || input.roomsCount < 1) {
    return 'At least one adult and one room are required.';
  }
  return null;
}
