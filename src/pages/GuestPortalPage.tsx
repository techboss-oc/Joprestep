import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Heart,
  LogIn,
  LogOut,
  Printer,
  Search,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/bookingEngine';
import { SafeImage } from '../components/BrandMark';

export function GuestPortalPage() {
  const {
    user,
    userProfile,
    loginWithGoogle,
    logout,
    bookings,
    rooms,
    currency,
    updateBooking,
    updateUserProfile,
    submitReview,
    navigate,
    setSelectedRoomId,
  } = useHotel();

  const [tab, setTab] = useState<'stays' | 'favourites' | 'profile' | 'review'>('stays');
  const [lookupRef, setLookupRef] = useState('');

  // Profile form state
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [preferences, setPreferences] = useState(userProfile?.preferences || '');
  const [birthday, setBirthday] = useState(userProfile?.birthday || '');
  const [anniversary, setAnniversary] = useState(userProfile?.anniversary || '');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewStay, setReviewStay] = useState('Executive Terrace Room');
  const [reviewComment, setReviewComment] = useState('');

  const guestBookings = useMemo(() => {
    if (user) {
      return bookings.filter(
        (b) =>
          b.guestUid === user.uid ||
          b.guestEmail.toLowerCase() === (user.email || '').toLowerCase(),
      );
    }
    if (lookupRef.trim()) {
      return bookings.filter(
        (b) => b.reference.toLowerCase() === lookupRef.trim().toLowerCase(),
      );
    }
    return [];
  }, [bookings, user, lookupRef]);

  const favouriteRooms = useMemo(() => {
    const ids = userProfile?.favouriteRoomIds || [];
    return rooms.filter((r) => ids.includes(r.id));
  }, [rooms, userProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      displayName: displayName || user?.displayName || 'Valued Guest',
      phone,
      preferences,
      birthday,
      anniversary,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) return;
    await submitReview({
      id: `rev-${Date.now()}`,
      guestUid: user?.uid || '',
      guestName: userProfile?.displayName || user?.displayName || 'Verified Guest',
      stayLabel: reviewStay,
      rating: reviewRating,
      comment: reviewComment.trim(),
      approved: false,
      createdAt: new Date().toISOString(),
    });
    setReviewComment('');
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#081224]/10">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-2">
              Guest Account Portal
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#081224]">
              {user ? `Welcome, ${userProfile?.displayName || user.displayName || 'Guest'}` : 'Manage Your Stay'}
            </h1>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 border border-[#081224]/20 text-xs font-semibold text-[#081224] hover:border-[#081224] inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <LogIn className="w-4 h-4 text-[#DFC388]" />
              <span>Sign In With Google</span>
            </button>
          )}
        </div>

        {/* Unauthenticated: Guest Lookup + Account Benefits */}
        {!user && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 bg-white border border-[#081224]/10 p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#081224]">Find a Guest Reservation</h2>
              <p className="text-sm text-slate-600">
                Booked without an account? Enter your unique booking reference (e.g.{' '}
                <span className="font-mono">JPH-20261228-A1B2</span>) to view details and print
                your receipt.
              </p>
              <div className="flex gap-2">
                <label htmlFor="guest-ref" className="sr-only">
                  Booking Reference
                </label>
                <input
                  id="guest-ref"
                  type="text"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="JPH-YYYYMMDD-XXXX"
                  className="flex-1 border border-[#081224]/15 px-3.5 py-2.5 text-sm font-mono uppercase"
                />
                <span className="px-3.5 py-2.5 bg-[#F8F6F1] border border-[#081224]/10 flex items-center">
                  <Search className="w-4 h-4 text-slate-500" />
                </span>
              </div>

              {guestBookings.length > 0 && (
                <div className="pt-4 space-y-3">
                  {guestBookings.map((bk) => (
                    <div key={bk.id} className="p-4 bg-[#F8F6F1] border border-[#081224]/10 text-xs space-y-2">
                      <div className="flex justify-between font-semibold text-[#081224]">
                        <span className="font-mono">{bk.reference}</span>
                        <span className="uppercase">{bk.status.replace('_', ' ')}</span>
                      </div>
                      <p>{bk.roomName}</p>
                      <p className="font-mono text-slate-600">
                        {bk.checkIn} → {bk.checkOut} · {formatCurrency(bk.totalAmount, currency)}
                      </p>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 text-[#081224] font-semibold underline pt-1"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print Receipt
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-[#081224] text-[#FCFBF8] p-8 space-y-5">
              <p className="text-xs tracking-[0.2em] text-[#DFC388] uppercase">Joprestep Privilege</p>
              <h2 className="font-serif text-3xl">Personal Guest Portal</h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li>• Access all upcoming and past reservations in one place</li>
                <li>• Download printable invoices &amp; request modifications or cancellations</li>
                <li>• Save favourite suites, dietary notes, and celebration dates</li>
                <li>• Submit verified stay reviews directly to hotel management</li>
              </ul>
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="px-6 py-3 bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679] text-xs font-semibold inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Continue With Google Account</span>
              </button>
            </div>
          </div>
        )}

        {/* Authenticated Guest Dashboard */}
        {user && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-2 border-b border-[#081224]/10 pb-3">
              {(
                [
                  { id: 'stays', label: 'Reservations', icon: Calendar },
                  { id: 'favourites', label: `Favourite Suites (${favouriteRooms.length})`, icon: Heart },
                  { id: 'profile', label: 'Profile & Celebrations', icon: UserIcon },
                  { id: 'review', label: 'Submit Review', icon: Star },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                      tab === t.id
                        ? 'bg-[#081224] text-[#FCFBF8]'
                        : 'bg-white border border-[#081224]/12 text-[#081224]/80 hover:border-[#081224]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {tab === 'stays' && (
              <div className="space-y-4">
                {guestBookings.length === 0 ? (
                  <div className="bg-white border border-[#081224]/10 p-10 text-center space-y-4">
                    <p className="font-serif text-2xl text-[#081224]">No Reservations Yet</p>
                    <p className="text-sm text-slate-600">
                      Explore our suite categories to book your next stay at JOPRESTEP HOTELS LIMITED.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('booking')}
                      className="px-6 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                    >
                      Book a Room
                    </button>
                  </div>
                ) : (
                  guestBookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="bg-white border border-[#081224]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                      <div className="space-y-1.5">
                        <p className="font-mono text-xs text-[#A68545] font-semibold">
                          {bk.reference} · {bk.status.replace('_', ' ').toUpperCase()}
                        </p>
                        <h3 className="font-serif text-2xl text-[#081224]">{bk.roomName}</h3>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {bk.checkIn} to {bk.checkOut} ({bk.nights} nights) · Total:{' '}
                          <strong className="font-mono text-[#081224]">
                            {formatCurrency(bk.totalAmount, currency)}
                          </strong>{' '}
                          · Payment: {bk.paymentStatus.replace('_', ' ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="px-3.5 py-2 border border-[#081224]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#081224]"
                        >
                          <Printer className="w-3.5 h-3.5" /> Receipt
                        </button>
                        {bk.status !== 'cancelled' && bk.status !== 'checked_out' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                void updateBooking(bk.id, { status: 'modification_requested' })
                              }
                              className="px-3.5 py-2 border border-[#081224]/20 text-xs font-semibold hover:border-[#081224]"
                            >
                              Request Change
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void updateBooking(bk.id, { status: 'cancellation_requested' })
                              }
                              className="px-3.5 py-2 border border-rose-300 text-rose-800 text-xs font-semibold hover:bg-rose-50"
                            >
                              Request Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'favourites' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {favouriteRooms.length === 0 ? (
                  <p className="text-sm text-slate-600 bg-white border border-[#081224]/10 p-8 md:col-span-2">
                    You have not saved any favourite rooms yet. Click the heart icon on any suite in
                    Rooms &amp; Suites.
                  </p>
                ) : (
                  favouriteRooms.map((room) => (
                    <div key={room.id} className="bg-white border border-[#081224]/10 p-5 flex gap-4">
                      <div className="w-28 h-24 bg-[#081224] shrink-0 overflow-hidden">
                        <SafeImage src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-serif text-xl text-[#081224]">{room.name}</h3>
                          <p className="font-mono text-xs text-slate-600">
                            {formatCurrency(room.nightlyRate, currency)} / night
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRoomId(room.id);
                            navigate('booking');
                          }}
                          className="w-fit px-4 py-1.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                        >
                          Book Suite
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white border border-[#081224]/10 p-8 max-w-2xl space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#081224]">Guest Profile & Special Dates</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="gp-name" className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      id="gp-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gp-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      Mobile / WhatsApp
                    </label>
                    <input
                      id="gp-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gp-bday" className="block text-xs font-medium text-slate-700 mb-1">
                      Birthday (For Celebratory Offers)
                    </label>
                    <input
                      id="gp-bday"
                      type="date"
                      value={birthday}
                      onChange={(e) => setBirthday(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gp-anniv" className="block text-xs font-medium text-slate-700 mb-1">
                      Anniversary Date
                    </label>
                    <input
                      id="gp-anniv"
                      type="date"
                      value={anniversary}
                      onChange={(e) => setAnniversary(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="gp-pref" className="block text-xs font-medium text-slate-700 mb-1">
                    Pillow, Floor & Dietary Preferences
                  </label>
                  <textarea
                    id="gp-pref"
                    rows={3}
                    value={preferences}
                    onChange={(e) => setPreferences(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                >
                  Save Profile
                </button>
              </form>
            )}

            {tab === 'review' && (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white border border-[#081224]/10 p-8 max-w-2xl space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#081224]">Share Your Stay Experience</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rv-suite" className="block text-xs font-medium text-slate-700 mb-1">
                      Room / Experience
                    </label>
                    <select
                      id="rv-suite"
                      value={reviewStay}
                      onChange={(e) => setReviewStay(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                      <option value="Signature Restaurant & Bar">Signature Restaurant & Bar</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="rv-rating" className="block text-xs font-medium text-slate-700 mb-1">
                      Rating
                    </label>
                    <select
                      id="rv-rating"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    >
                      <option value={5}>5 Stars — Exceptional</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Needs Attention</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="rv-comment" className="block text-xs font-medium text-slate-700 mb-1">
                    Your Review *
                  </label>
                  <textarea
                    id="rv-comment"
                    rows={4}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tell us about your arrival, suite comfort, and service..."
                    className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                >
                  Submit Guest Review
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
