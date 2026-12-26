import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingPrice,
  calculateNights,
  datesOverlap,
  formatCurrency,
  generateBookingReference,
  getAvailableUnitsForRoom,
  validateBookingInput,
} from './bookingEngine';
import type { Booking, HotelSettings, Room, SpecialOffer } from '../types/hotel';

const sampleRoom: Room = {
  id: 'room-exec',
  name: 'Executive King Suite',
  slug: 'executive-king-suite',
  category: 'Executive',
  description: 'Sample suite',
  sizeSqm: 52,
  bedConfiguration: '1 King Bed',
  maxAdults: 3,
  maxChildren: 2,
  totalUnits: 3,
  nightlyRate: 150000,
  weekendRateMultiplier: 1.15,
  extraGuestFee: 25000,
  amenities: ['Wi-Fi', 'Lounge Access'],
  images: [],
  status: 'available',
  featured: true,
};

const sampleSettings: HotelSettings = {
  currency: 'NGN',
  vatPercent: 7.5,
  serviceChargePercent: 5,
  depositPercent: 30,
  seasonalMultiplier: 1.0,
  seasonalLabel: 'Standard Season',
  allowPayAtHotel: true,
  allowBankTransfer: true,
  enableOnlineFoodOrdering: true,
  bankDetails: {
    bankName: 'Placeholder Bank',
    accountName: 'JOPRESTEP HOTELS LIMITED',
    accountNumber: '0000000000',
  },
  cancellationPolicy: 'Free cancellation 48 hours prior to arrival.',
  checkInTime: '14:00',
  checkOutTime: '12:00',
};

const sampleOffers: SpecialOffer[] = [
  {
    id: 'offer-1',
    title: 'Direct Booking Welcome',
    category: 'Exclusive',
    summary: '10% off direct bookings',
    details: 'Sample offer',
    promoCode: 'JOPRESTEP10',
    discountPercent: 10,
    validUntil: '2027-12-31',
    active: true,
  },
];

test('calculateNights computes exact night count and rejects inverted dates', () => {
  assert.equal(calculateNights('2027-01-10', '2027-01-13'), 3);
  assert.equal(calculateNights('2027-01-13', '2027-01-10'), 0);
  assert.equal(calculateNights('invalid', '2027-01-13'), 0);
});

test('datesOverlap prevents double-booking while allowing same-day turnover', () => {
  assert.equal(datesOverlap('2027-02-10', '2027-02-13', '2027-02-12', '2027-02-15'), true);
  assert.equal(datesOverlap('2027-02-10', '2027-02-13', '2027-02-13', '2027-02-16'), false);
});

test('getAvailableUnitsForRoom subtracts overlapping active reservations and ignores cancelled ones', () => {
  const bookings: Booking[] = [
    {
      id: 'b1',
      reference: 'JPH-20270210-ABCD',
      guestName: 'Adaeze',
      guestEmail: 'adaeze@example.com',
      roomId: 'room-exec',
      roomName: 'Executive King Suite',
      checkIn: '2027-02-10',
      checkOut: '2027-02-14',
      nights: 4,
      adults: 2,
      children: 0,
      roomsCount: 2,
      subtotal: 600000,
      taxesAndFees: 75000,
      discountAmount: 0,
      totalAmount: 675000,
      depositAmount: 202500,
      amountPaid: 0,
      currency: 'NGN',
      paymentMethod: 'pay_at_hotel',
      paymentStatus: 'unpaid',
      status: 'confirmed',
      source: 'online',
      createdAt: '2027-01-01T00:00:00Z',
    },
    {
      id: 'b2',
      reference: 'JPH-20270210-EFGH',
      guestName: 'Chidi',
      guestEmail: 'chidi@example.com',
      roomId: 'room-exec',
      roomName: 'Executive King Suite',
      checkIn: '2027-02-11',
      checkOut: '2027-02-13',
      nights: 2,
      adults: 2,
      children: 0,
      roomsCount: 1,
      subtotal: 300000,
      taxesAndFees: 37500,
      discountAmount: 0,
      totalAmount: 337500,
      depositAmount: 101250,
      amountPaid: 0,
      currency: 'NGN',
      paymentMethod: 'pay_at_hotel',
      paymentStatus: 'unpaid',
      status: 'cancelled',
      source: 'online',
      createdAt: '2027-01-01T00:00:00Z',
    },
  ];

  // 3 total units - 2 confirmed overlapping = 1 available (cancelled b2 ignored)
  assert.equal(getAvailableUnitsForRoom(sampleRoom, bookings, '2027-02-11', '2027-02-13'), 1);
  // Non-overlapping dates have full 3 units
  assert.equal(getAvailableUnitsForRoom(sampleRoom, bookings, '2027-02-14', '2027-02-16'), 3);
});

test('calculateBookingPrice applies weekend rates, extra guest fees, promo code, VAT & service charge accurately', () => {
  // 2027-01-08 is Friday, 2027-01-09 is Saturday -> 2 weekend nights
  const result = calculateBookingPrice({
    room: sampleRoom,
    checkIn: '2027-01-08',
    checkOut: '2027-01-10',
    roomsCount: 1,
    adults: 3, // 1 extra adult over included 2
    children: 0,
    settings: sampleSettings,
    promoCode: 'joprestep10',
    offers: sampleOffers,
  });

  assert.equal(result.nights, 2);
  assert.equal(result.weekendNights, 2);
  assert.equal(result.baseRoomCost, 300000);
  assert.equal(result.weekendAdjustment, 45000);
  assert.equal(result.extraGuestCharges, 50000);
  assert.equal(result.subtotal, 395000);
  assert.equal(result.appliedPromoCode, 'JOPRESTEP10');
  assert.equal(result.discountAmount, 39500);
  // Discounted subtotal = 355,500; VAT 7.5% = 26,663; Service 5% = 17,775 -> total 399,938
  assert.equal(result.vatAmount, Math.round(355500 * 0.075));
  assert.equal(result.serviceChargeAmount, Math.round(355500 * 0.05));
  assert.equal(result.totalAmount, 355500 + result.vatAmount + result.serviceChargeAmount);
  assert.equal(result.depositAmount, Math.round(result.totalAmount * 0.3));
});

test('generateBookingReference matches Firestore security rule pattern ^JPH-[A-Z0-9-]+$', () => {
  const ref = generateBookingReference();
  assert.match(ref, /^JPH-\d{8}-[A-Z0-9]{4}$/);
});

test('formatCurrency displays Naira symbol by default and converts cleanly', () => {
  assert.equal(formatCurrency(150000, 'NGN').startsWith('₦'), true);
  assert.equal(formatCurrency(160000, 'USD'), '$100');
});

test('validateBookingInput catches missing or malformed fields', () => {
  assert.ok(
    validateBookingInput({
      guestName: 'A',
      guestEmail: 'bad-email',
      guestPhone: '123',
      checkIn: '2027-01-10',
      checkOut: '2027-01-09',
      adults: 2,
      roomsCount: 1,
    }),
  );
  assert.equal(
    validateBookingInput({
      guestName: 'Ngozi Okafor',
      guestEmail: 'ngozi@example.com',
      guestPhone: '+2348012345678',
      checkIn: '2027-01-10',
      checkOut: '2027-01-12',
      adults: 2,
      roomsCount: 1,
    }),
    null,
  );
});
