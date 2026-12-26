import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Printer,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { Booking, PaymentMethod } from '../types/hotel';
import {
  calculateBookingPrice,
  formatCurrency,
  getAvailableUnitsForRoom,
  validateBookingInput,
} from '../utils/bookingEngine';
import { BookingWidget } from '../components/BookingWidget';
import { JoprestepLogo, SafeImage } from '../components/BrandMark';

export function BookingPage() {
  const {
    rooms,
    bookings,
    offers,
    settings,
    currency,
    gateways,
    searchCriteria,
    selectedRoomId,
    setSelectedRoomId,
    user,
    userProfile,
    saveBooking,
    navigate,
    notify,
  } = useHotel();

  const [step, setStep] = useState<'select' | 'details' | 'confirmed'>(
    selectedRoomId ? 'details' : 'select',
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);
  const [guestName, setGuestName] = useState(userProfile?.displayName || user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(userProfile?.email || user?.email || '');
  const [guestPhone, setGuestPhone] = useState(userProfile?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_at_hotel');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || rooms[0],
    [rooms, selectedRoomId],
  );

  const availableUnits = useMemo(() => {
    if (!selectedRoom) return 0;
    return getAvailableUnitsForRoom(
      selectedRoom,
      bookings,
      searchCriteria.checkIn,
      searchCriteria.checkOut,
    );
  }, [selectedRoom, bookings, searchCriteria.checkIn, searchCriteria.checkOut]);

  const pricing = useMemo(() => {
    if (!selectedRoom) return null;
    return calculateBookingPrice({
      room: selectedRoom,
      checkIn: searchCriteria.checkIn,
      checkOut: searchCriteria.checkOut,
      roomsCount: searchCriteria.roomsCount,
      adults: searchCriteria.adults,
      children: searchCriteria.children,
      settings,
      promoCode,
      offers,
    });
  }, [selectedRoom, searchCriteria, settings, promoCode, offers]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setGatewayNotice(null);

    if (!selectedRoom || !pricing) return;

    const validationError = validateBookingInput({
      guestName,
      guestEmail,
      guestPhone,
      checkIn: searchCriteria.checkIn,
      checkOut: searchCriteria.checkOut,
      adults: searchCriteria.adults,
      roomsCount: searchCriteria.roomsCount,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (availableUnits < searchCriteria.roomsCount) {
      setErrorMsg(`Only ${availableUnits} unit(s) remain for ${selectedRoom.name} on these dates.`);
      return;
    }

    setSubmitting(true);
    try {
      // If Paystack or Flutterwave selected, attempt real server-side initialization first.
      // NEVER fake a real payment if keys are unconfigured!
      if (paymentMethod === 'paystack' || paymentMethod === 'flutterwave') {
        const initEndpoint =
          paymentMethod === 'paystack'
            ? '/api/payments/paystack/initialize'
            : '/api/payments/flutterwave/initialize';
        const initRes = await fetch(initEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: guestEmail,
            guestName,
            amountNGN: pricing.depositAmount > 0 ? pricing.depositAmount : pricing.totalAmount,
            reference: `JPH-PRE-${Date.now()}`,
            callbackUrl: window.location.href,
          }),
        });
        const initData = (await initRes.json()) as {
          configured?: boolean;
          authorizationUrl?: string;
          error?: string;
        };

        if (!initRes.ok || !initData.configured) {
          setGatewayNotice(
            initData.error ||
              `${paymentMethod.toUpperCase()} API keys are not configured yet. Real online payments are never simulated. Please switch to Bank Transfer or Pay at Hotel to complete this reservation.`,
          );
          setSubmitting(false);
          return;
        }
      }

      // Execute server-side transactional reservation (double-booking lock)
      const reserveRes = await fetch('/api/booking/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: selectedRoom.id,
          roomSnapshot: selectedRoom,
          guestUid: user?.uid || '',
          guestName,
          guestEmail,
          guestPhone,
          checkIn: searchCriteria.checkIn,
          checkOut: searchCriteria.checkOut,
          adults: searchCriteria.adults,
          children: searchCriteria.children,
          roomsCount: searchCriteria.roomsCount,
          promoCode,
          paymentMethod,
          specialRequests,
        }),
      });

      const reservePayload = (await reserveRes.json()) as {
        booking?: Booking;
        error?: string;
      };

      if (!reserveRes.ok || !reservePayload.booking) {
        setErrorMsg(reservePayload.error || 'Unable to complete reservation.');
        setSubmitting(false);
        return;
      }

      await saveBooking(reservePayload.booking);
      setConfirmedBooking(reservePayload.booking);
      setStep('confirmed');
      notify(`Reservation ${reservePayload.booking.reference} recorded.`);
    } catch {
      setErrorMsg('Network error while confirming reservation. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-10">
        {/* Progress Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 no-print">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-2">
              Direct Reservation Engine
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#081224]">
              {step === 'select'
                ? 'Select Your Sanctuary'
                : step === 'details'
                ? 'Guest Details & Payment'
                : 'Reservation Confirmed'}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <span className={step === 'select' ? 'text-[#081224] font-semibold' : 'text-slate-400'}>
              01. Room Selection
            </span>
            <span className="text-slate-300">/</span>
            <span className={step === 'details' ? 'text-[#081224] font-semibold' : 'text-slate-400'}>
              02. Guest & Payment
            </span>
            <span className="text-slate-300">/</span>
            <span className={step === 'confirmed' ? 'text-[#081224] font-semibold' : 'text-slate-400'}>
              03. Confirmation
            </span>
          </div>
        </div>

        {/* STEP 1: ROOM AVAILABILITY SELECTION */}
        {step === 'select' && (
          <div className="space-y-8">
            <BookingWidget variant="inline" onSearch={() => undefined} />

            <div className="space-y-5">
              {rooms
                .filter((r) => r.status === 'available')
                .filter(
                  (r) =>
                    searchCriteria.roomCategory === 'All' ||
                    r.category === searchCriteria.roomCategory,
                )
                .map((room) => {
                  const avail = getAvailableUnitsForRoom(
                    room,
                    bookings,
                    searchCriteria.checkIn,
                    searchCriteria.checkOut,
                  );
                  const roomPrice = calculateBookingPrice({
                    room,
                    checkIn: searchCriteria.checkIn,
                    checkOut: searchCriteria.checkOut,
                    roomsCount: searchCriteria.roomsCount,
                    adults: searchCriteria.adults,
                    children: searchCriteria.children,
                    settings,
                    offers,
                  });

                  return (
                    <div
                      key={room.id}
                      className="bg-white border border-[#081224]/10 grid grid-cols-1 md:grid-cols-12 overflow-hidden"
                    >
                      <div className="md:col-span-4 aspect-[4/3] md:aspect-auto bg-[#081224]">
                        <SafeImage
                          src={room.images[0]}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="md:col-span-5 p-6 flex flex-col justify-between">
                        <div>
                          <p className="text-xs text-[#A68545] mb-1">
                            {room.category} · {room.sizeSqm} m² · {room.bedConfiguration}
                          </p>
                          <h2 className="font-serif text-2xl text-[#081224] mb-2">{room.name}</h2>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            {room.description}
                          </p>
                        </div>
                        <p className="text-xs font-medium text-emerald-700">
                          {avail >= searchCriteria.roomsCount
                            ? `${avail} unit(s) available for ${roomPrice.nights} night(s)`
                            : 'Insufficient units for selected dates'}
                        </p>
                      </div>
                      <div className="md:col-span-3 p-6 bg-[#FCFBF8] border-t md:border-t-0 md:border-l border-[#081224]/10 flex flex-col justify-between items-start md:items-end">
                        <div className="md:text-right">
                          <p className="text-xs text-slate-500">Nightly Rate</p>
                          <p className="font-mono text-xl font-semibold text-[#081224] tabular-nums">
                            {formatCurrency(room.nightlyRate, currency)}
                          </p>
                          {roomPrice.nights > 0 && (
                            <p className="text-xs text-slate-500 mt-1 tabular-nums">
                              Est. Total: {formatCurrency(roomPrice.totalAmount, currency)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={avail < searchCriteria.roomsCount || roomPrice.nights < 1}
                          onClick={() => {
                            setSelectedRoomId(room.id);
                            setStep('details');
                          }}
                          className="w-full mt-4 py-2.5 px-4 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] disabled:opacity-40 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Select Suite</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* STEP 2: GUEST DETAILS & PAYMENT */}
        {step === 'details' && selectedRoom && pricing && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleConfirmBooking} className="lg:col-span-7 space-y-6">
              <button
                type="button"
                onClick={() => setStep('select')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#081224]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Room or Dates</span>
              </button>

              {/* Guest Information */}
              <div className="bg-white border border-[#081224]/10 p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#081224]">Guest Information</h2>
                  <span className="text-xs text-slate-500">
                    {user ? 'Signed-in Guest' : 'Guest Checkout (No account required)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="bk-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Primary Guest Full Name *
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Chidinma Okafor"
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email Address (For Receipt) *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="bk-requests" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Special Requests / Arrival Notes (Optional)
                    </label>
                    <textarea
                      id="bk-requests"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Airport pickup coordination, dietary notes, high-floor preference..."
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white border border-[#081224]/10 p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#081224]">Payment Method</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Card payments are verified strictly server-side through provider webhooks. No card
                    details are stored on this platform.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('pay_at_hotel');
                      setGatewayNotice(null);
                    }}
                    disabled={!settings.allowPayAtHotel}
                    className={`p-4 border text-left transition-colors ${
                      paymentMethod === 'pay_at_hotel'
                        ? 'border-[#081224] bg-[#F8F6F1]'
                        : 'border-[#081224]/15 hover:border-[#081224]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Building2 className="w-4 h-4 text-[#A68545]" />
                      <span className="text-[11px] font-medium text-emerald-700">Available</span>
                    </div>
                    <p className="text-sm font-semibold text-[#081224]">Pay at the Hotel</p>
                    <p className="text-xs text-slate-500 mt-0.5">Settle upon arrival at reception</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('bank_transfer');
                      setGatewayNotice(null);
                    }}
                    disabled={!settings.allowBankTransfer}
                    className={`p-4 border text-left transition-colors ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[#081224] bg-[#F8F6F1]'
                        : 'border-[#081224]/15 hover:border-[#081224]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Landmark className="w-4 h-4 text-[#A68545]" />
                      <span className="text-[11px] font-medium text-emerald-700">Available</span>
                    </div>
                    <p className="text-sm font-semibold text-[#081224]">Direct Bank Transfer</p>
                    <p className="text-xs text-slate-500 mt-0.5">Verified by Accounts team</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('paystack');
                      setGatewayNotice(null);
                    }}
                    className={`p-4 border text-left transition-colors ${
                      paymentMethod === 'paystack'
                        ? 'border-[#081224] bg-[#F8F6F1]'
                        : 'border-[#081224]/15 hover:border-[#081224]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <CreditCard className="w-4 h-4 text-[#A68545]" />
                      <span className="text-[11px] font-medium text-slate-500">
                        {gateways.paystackConfigured ? 'Live' : 'Key Required'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#081224]">Paystack (Cards / Transfer)</p>
                    <p className="text-xs text-slate-500 mt-0.5">Server-verified NGN gateway</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('flutterwave');
                      setGatewayNotice(null);
                    }}
                    className={`p-4 border text-left transition-colors ${
                      paymentMethod === 'flutterwave'
                        ? 'border-[#081224] bg-[#F8F6F1]'
                        : 'border-[#081224]/15 hover:border-[#081224]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <CreditCard className="w-4 h-4 text-[#A68545]" />
                      <span className="text-[11px] font-medium text-slate-500">
                        {gateways.flutterwaveConfigured ? 'Live' : 'Key Required'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#081224]">Flutterwave Checkout</p>
                    <p className="text-xs text-slate-500 mt-0.5">Local & international cards</p>
                  </button>
                </div>

                {paymentMethod === 'bank_transfer' && (
                  <div className="p-4 bg-[#F8F6F1] border border-[#081224]/10 text-xs space-y-1">
                    <p className="font-semibold text-[#081224]">Hotel Corporate Bank Details</p>
                    <p>Bank: {settings.bankDetails.bankName}</p>
                    <p>Account Name: {settings.bankDetails.accountName}</p>
                    <p className="font-mono">Account Number: {settings.bankDetails.accountNumber}</p>
                    <p className="text-slate-500 pt-1">
                      Your booking will be held as Pending Verification until our Accounts team confirms receipt.
                    </p>
                  </div>
                )}

                {gatewayNotice && (
                  <div className="p-4 bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <p>{gatewayNotice}</p>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] disabled:opacity-50 text-sm font-semibold tracking-wide transition-colors"
                >
                  {submitting
                    ? 'Verifying Availability & Reserving...'
                    : paymentMethod === 'pay_at_hotel'
                    ? 'Confirm Reservation (Pay at Hotel)'
                    : paymentMethod === 'bank_transfer'
                    ? 'Reserve & Receive Transfer Instructions'
                    : `Initialize ${paymentMethod === 'paystack' ? 'Paystack' : 'Flutterwave'} Payment`}
                </button>
              </div>
            </form>

            {/* Right Column: Live Price Summary */}
            <aside className="lg:col-span-5 bg-white border border-[#081224]/10 p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
              <div className="flex gap-4 pb-5 border-b border-[#081224]/10">
                <div className="w-24 h-20 bg-[#081224] shrink-0 overflow-hidden">
                  <SafeImage src={selectedRoom.images[0]} alt={selectedRoom.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-xs text-[#A68545]">{selectedRoom.category}</p>
                  <h3 className="font-serif text-xl text-[#081224]">{selectedRoom.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {searchCriteria.checkIn} → {searchCriteria.checkOut} ({pricing.nights} night
                    {pricing.nights === 1 ? '' : 's'})
                  </p>
                </div>
              </div>

              {/* Promo Code */}
              <div>
                <label htmlFor="bk-promo" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Promo / Offer Code (Try JOPRESTEP10)
                </label>
                <div className="flex gap-2">
                  <input
                    id="bk-promo"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Enter promo code"
                    className="flex-1 border border-[#081224]/15 px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-[#C5A25D]"
                  />
                  <span className="inline-flex items-center px-3 bg-[#F8F6F1] border border-[#081224]/10 text-xs text-slate-600">
                    <Tag className="w-3.5 h-3.5 mr-1 text-[#A68545]" />
                    {pricing.appliedPromoCode ? 'Applied' : 'Optional'}
                  </span>
                </div>
              </div>

              {/* Itemized Breakdown */}
              <div className="space-y-2.5 text-xs pt-2 border-t border-[#081224]/10">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Room Rate ({searchCriteria.roomsCount} × {pricing.nights} nights)
                  </span>
                  <span className="font-mono tabular-nums">{formatCurrency(pricing.baseRoomCost, currency)}</span>
                </div>
                {pricing.weekendAdjustment > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Weekend Rate Adjustment ({pricing.weekendNights}N)</span>
                    <span className="font-mono tabular-nums">+{formatCurrency(pricing.weekendAdjustment, currency)}</span>
                  </div>
                )}
                {pricing.extraGuestCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Extra Guest Charges</span>
                    <span className="font-mono tabular-nums">+{formatCurrency(pricing.extraGuestCharges, currency)}</span>
                  </div>
                )}
                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Promo Savings ({pricing.appliedPromoCode})</span>
                    <span className="font-mono tabular-nums">-{formatCurrency(pricing.discountAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600">VAT ({settings.vatPercent}%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(pricing.vatAmount, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Service Charge ({settings.serviceChargePercent}%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(pricing.serviceChargeAmount, currency)}</span>
                </div>

                <div className="flex justify-between pt-3 border-t border-[#081224]/15 text-base font-semibold text-[#081224]">
                  <span>Total Stay</span>
                  <span className="font-mono tabular-nums">{formatCurrency(pricing.totalAmount, currency)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#A68545]">
                  <span>Required Deposit ({settings.depositPercent}%)</span>
                  <span className="font-mono font-semibold tabular-nums">{formatCurrency(pricing.depositAmount, currency)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#081224]/10 text-xs text-slate-500 space-y-2">
                <p className="flex items-center gap-1.5 text-[#081224] font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#A68545]" />
                  <span>Cancellation Policy</span>
                </p>
                <p className="leading-relaxed">{settings.cancellationPolicy}</p>
              </div>
            </aside>
          </div>
        )}

        {/* STEP 3: CONFIRMED RECEIPT */}
        {step === 'confirmed' && confirmedBooking && (
          <div className="max-w-3xl mx-auto bg-white border border-[#081224]/12 p-8 sm:p-12 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#081224]/10">
              <JoprestepLogo variant="dark" />
              <div className="sm:text-right">
                <p className="text-xs text-slate-500 uppercase tracking-wider">Booking Reference</p>
                <p className="font-mono text-xl font-bold text-[#081224] tabular-nums">
                  {confirmedBooking.reference}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-[#F8F6F1] p-5 border border-[#C5A25D]/35">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-2xl text-[#081224]">
                  Thank You, {confirmedBooking.guestName}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Your reservation is recorded with status{' '}
                  <strong className="text-[#081224] uppercase">{confirmedBooking.status.replace('_', ' ')}</strong>{' '}
                  and payment state{' '}
                  <strong className="text-[#081224] uppercase">{confirmedBooking.paymentStatus.replace('_', ' ')}</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs py-4 border-y border-[#081224]/10">
              <div>
                <p className="text-slate-500">Room Category</p>
                <p className="font-semibold text-[#081224] mt-1">{confirmedBooking.roomName}</p>
              </div>
              <div>
                <p className="text-slate-500">Check-in</p>
                <p className="font-mono font-semibold text-[#081224] mt-1">{confirmedBooking.checkIn}</p>
              </div>
              <div>
                <p className="text-slate-500">Check-out</p>
                <p className="font-mono font-semibold text-[#081224] mt-1">{confirmedBooking.checkOut}</p>
              </div>
              <div>
                <p className="text-slate-500">Guests & Units</p>
                <p className="font-semibold text-[#081224] mt-1">
                  {confirmedBooking.adults}A / {confirmedBooking.children}C · {confirmedBooking.roomsCount} Rm
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-mono tabular-nums">{formatCurrency(confirmedBooking.subtotal, currency)}</span>
              </div>
              {confirmedBooking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Savings ({confirmedBooking.promoCode})</span>
                  <span className="font-mono tabular-nums">-{formatCurrency(confirmedBooking.discountAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Taxes & Service Charge</span>
                <span className="font-mono tabular-nums">{formatCurrency(confirmedBooking.taxesAndFees, currency)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#081224]/15 font-semibold text-lg">
                <span>Total Amount</span>
                <span className="font-mono tabular-nums">{formatCurrency(confirmedBooking.totalAmount, currency)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#0F1F3D]"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('portal')}
                className="px-5 py-2.5 border border-[#081224]/20 text-[#081224] text-xs font-semibold hover:border-[#081224]"
              >
                Open Guest Portal
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-5 py-2.5 text-xs font-medium text-slate-600 hover:text-[#081224]"
              >
                Return Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
