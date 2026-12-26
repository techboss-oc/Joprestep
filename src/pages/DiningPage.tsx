import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowRight, CheckCircle2, Clock, QrCode, Sparkles } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency, isValidEmail } from '../utils/bookingEngine';
import { SafeImage } from '../components/BrandMark';
import { HOTEL_IMAGES } from '../data/seedData';

export function DiningPage() {
  const { cmsContent, menuItems, currency, navigate, createTableReservation } = useHotel();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [seatingArea, setSeatingArea] = useState('Main Dining Salon');
  const [notes, setNotes] = useState('');
  const [reserved, setReserved] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const targetUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/menu?qr=restaurant-main`
        : 'https://joprestephotels.example/menu?qr=restaurant-main';
    QRCode.toDataURL(targetUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#081224', light: '#FCFBF8' },
    })
      .then(setQrDataUrl)
      .catch(() => undefined);
  }, []);

  const chefPicks = menuItems.filter((m) => m.available && m.chefRecommended).slice(0, 4);

  const handleTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (guestName.trim().length < 2 || !isValidEmail(guestEmail)) {
      setErr('Please provide your name and a valid email address.');
      return;
    }
    await createTableReservation({
      id: `tbl-${Date.now()}`,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      date,
      time,
      guests,
      seatingArea,
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    setReserved(true);
    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setNotes('');
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-20">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase">
              Restaurant & Champagne Bar
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] leading-[1.08]">
              {cmsContent.restaurant.name}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {cmsContent.restaurant.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#081224]/10 text-xs">
              <div>
                <p className="font-semibold text-[#081224] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#A68545]" /> Breakfast
                </p>
                <p className="text-slate-600 mt-1">{cmsContent.restaurant.breakfastHours}</p>
              </div>
              <div>
                <p className="font-semibold text-[#081224] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#A68545]" /> Lunch & Dinner
                </p>
                <p className="text-slate-600 mt-1">{cmsContent.restaurant.lunchDinnerHours}</p>
              </div>
              <div>
                <p className="font-semibold text-[#081224] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#A68545]" /> Bar & Lounge
                </p>
                <p className="text-slate-600 mt-1">{cmsContent.restaurant.barHours}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('menu', { qrSlug: 'restaurant-main' })}
                className="px-6 py-3 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold inline-flex items-center gap-2"
              >
                <QrCode className="w-4 h-4 text-[#DFC388]" />
                <span>Launch Digital QR Menu</span>
              </button>
              <a
                href="#reserve-table"
                className="px-6 py-3 border border-[#081224]/25 text-[#081224] hover:border-[#081224] text-xs font-semibold"
              >
                Reserve a Table
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-[#081224] overflow-hidden">
              <SafeImage
                src={HOTEL_IMAGES.signatureDining}
                alt="Evening service at The Staircase Dining Room"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Chef's Recommendations */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-2">
                Chef’s Selections · Sample Menu
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#081224]">
                Signature Dishes & Cocktails
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081224] hover:text-[#A68545]"
            >
              <span>Browse Full Digital Menu ({menuItems.length} Items)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {chefPicks.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#081224]/10 p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <span>
                      {item.category} · {item.venue === 'bar' ? 'Bar' : 'Dining Room'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#A68545] font-medium">
                      <Sparkles className="w-3.5 h-3.5" /> Chef’s Pick
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <h3 className="font-serif text-2xl text-[#081224]">{item.name}</h3>
                    <span className="font-mono text-sm font-semibold text-[#081224] tabular-nums shrink-0">
                      {formatCurrency(item.price, currency)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
                {(item.dietaryTags.length > 0 || item.allergens.length > 0) && (
                  <p className="text-xs text-slate-500 pt-3 border-t border-[#081224]/8">
                    {item.dietaryTags.join(' · ')}
                    {item.allergens.length > 0 ? ` — Allergens: ${item.allergens.join(', ')}` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* QR Code Preview + Table Reservation Form */}
        <section id="reserve-table" className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Scannable QR Card */}
          <div className="lg:col-span-5 bg-[#081224] text-[#FCFBF8] p-8 sm:p-10 space-y-6">
            <p className="text-xs tracking-[0.22em] text-[#DFC388] uppercase">
              Contactless Hospitality
            </p>
            <h2 className="font-serif text-3xl">Scan for Live Digital Menu</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Guests seated at any dining table, bar counter, or private suite can scan our
              permanent QR code to browse dishes, inspect allergen details, and request table or
              room-service delivery.
            </p>
            <div className="bg-[#FCFBF8] p-5 w-fit">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR code linking to JOPRESTEP HOTELS LIMITED Digital Menu"
                  className="w-44 h-44"
                />
              ) : (
                <div className="w-44 h-44 bg-slate-200 animate-pulse" />
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('menu', { qrSlug: 'restaurant-main' })}
              className="px-5 py-2.5 bg-[#C5A25D] text-[#081224] text-xs font-semibold hover:bg-[#D5B679] inline-flex items-center gap-2"
            >
              <span>Preview Mobile Digital Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Table Reservation Form */}
          <div className="lg:col-span-7 bg-white border border-[#081224]/10 p-8 sm:p-10">
            <h2 className="font-serif text-3xl text-[#081224] mb-2">Reserve a Dining Table</h2>
            <p className="text-sm text-slate-600 mb-6">
              Book lunch, evening fine dining, or private champagne lounge seating.
            </p>

            {reserved ? (
              <div className="p-6 bg-[#F8F6F1] border border-[#C5A25D]/40 space-y-3">
                <p className="flex items-center gap-2 font-serif text-2xl text-[#081224]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Table Request Received</span>
                </p>
                <p className="text-sm text-slate-600">
                  Our Maître d&apos; team has received your reservation request for {date} at {time}.
                </p>
                <button
                  type="button"
                  onClick={() => setReserved(false)}
                  className="text-xs font-semibold text-[#081224] underline"
                >
                  Make Another Reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleTableSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tr-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Guest Name *
                  </label>
                  <input
                    id="tr-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="tr-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="tr-phone"
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-area" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Seating Preference
                  </label>
                  <select
                    id="tr-area"
                    value={seatingArea}
                    onChange={(e) => setSeatingArea(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C5A25D]"
                  >
                    <option>Main Dining Salon</option>
                    <option>Champagne & Cocktail Bar</option>
                    <option>Poolside Terrace</option>
                    <option>Private Dining Room</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="tr-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Date *
                  </label>
                  <input
                    id="tr-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="tr-time" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Time *
                    </label>
                    <input
                      id="tr-time"
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="tr-guests" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Guests
                    </label>
                    <select
                      id="tr-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full border border-[#081224]/15 px-3 py-2.5 text-sm tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="tr-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Dietary Requirements or Occasion
                  </label>
                  <textarea
                    id="tr-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anniversary celebration, allergy notes..."
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                {err && <p className="sm:col-span-2 text-xs text-rose-700">{err}</p>}
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold tracking-wide"
                  >
                    Confirm Table Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
