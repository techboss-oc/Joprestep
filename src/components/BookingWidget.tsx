import React from 'react';
import { ArrowRight, BedDouble, Calendar, ChevronDown, Sparkles, Users } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { RoomCategory } from '../types/hotel';
import { calculateNights } from '../utils/bookingEngine';

function formatReadableDate(iso: string): string {
  if (!iso) return 'Select date';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function BookingWidget({
  onSearch,
  variant = 'floating',
}: {
  onSearch?: () => void;
  variant?: 'floating' | 'inline';
}) {
  const { searchCriteria, setSearchCriteria, navigate } = useHotel();
  const nights = calculateNights(searchCriteria.checkIn, searchCriteria.checkOut);
  const totalGuests = searchCriteria.adults + searchCriteria.children;

  const isDark = variant === 'floating';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch();
    } else {
      navigate('booking');
    }
  };

  const cellBase = isDark
    ? 'relative px-4 xl:px-5 py-4 transition-colors hover:bg-white/[0.04] focus-within:bg-white/[0.06]'
    : 'relative px-4 xl:px-5 py-4 transition-colors hover:bg-[#F8F6F1]/70 focus-within:bg-[#F8F6F1]';

  const labelBase = isDark
    ? 'flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-[#DFC388] uppercase mb-1.5 whitespace-nowrap'
    : 'flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#9A7B3E] uppercase mb-1.5 whitespace-nowrap';

  const selectBase = isDark
    ? 'w-full appearance-none bg-transparent pr-5 py-0.5 text-[14px] xl:text-[15px] font-medium text-[#FCFBF8] tabular-nums focus:outline-none cursor-pointer [&>option]:bg-[#081224] [&>option]:text-[#FCFBF8]'
    : 'w-full appearance-none bg-transparent pr-5 py-0.5 text-[14px] xl:text-[15px] font-medium text-[#081224] tabular-nums focus:outline-none cursor-pointer [&>option]:bg-white [&>option]:text-[#081224]';

  const subtextBase = isDark
    ? 'text-[11px] text-slate-400 mt-0.5 truncate'
    : 'text-[11px] text-slate-500 mt-0.5 truncate';

  const chevronColor = isDark ? 'text-[#DFC388]/80' : 'text-[#9A7B3E]';

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Room availability search"
      className={
        isDark
          ? 'relative bg-[#071122]/90 backdrop-blur-xl text-[#FCFBF8] border border-[#C5A25D]/30 shadow-[0_32px_80px_rgba(3,8,18,0.65)]'
          : 'relative bg-white text-[#081224] border border-[#081224]/12 shadow-[0_16px_44px_rgba(8,18,36,0.06)]'
      }
    >
      {/* Subtle architectural champagne-gold top hairline */}
      <div
        aria-hidden="true"
        className={
          isDark
            ? 'h-[1px] w-full bg-gradient-to-r from-transparent via-[#DFC388]/70 to-transparent'
            : 'h-[2px] w-full bg-gradient-to-r from-transparent via-[#C5A25D]/50 to-transparent'
        }
      />

      <div
        className={`grid grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_0.84fr_0.92fr_0.78fr_1.08fr_1.32fr] divide-y lg:divide-y-0 ${
          isDark ? 'lg:divide-x divide-white/10' : 'lg:divide-x divide-[#081224]/10'
        }`}
      >
        {/* CHECK-IN */}
        <div className={cellBase}>
          <label htmlFor="bw-checkin" className={labelBase}>
            <Calendar className="w-3 h-3 shrink-0" />
            <span>Check-in</span>
          </label>
          <input
            id="bw-checkin"
            type="date"
            value={searchCriteria.checkIn}
            onChange={(e) => setSearchCriteria((prev) => ({ ...prev, checkIn: e.target.value }))}
            required
            className={`w-full bg-transparent py-0.5 text-[15px] font-medium tabular-nums focus:outline-none cursor-pointer ${
              isDark ? 'text-[#FCFBF8] [color-scheme:dark]' : 'text-[#081224] [color-scheme:light]'
            }`}
          />
          <p className={subtextBase}>{formatReadableDate(searchCriteria.checkIn)}</p>
        </div>

        {/* CHECK-OUT */}
        <div className={cellBase}>
          <label htmlFor="bw-checkout" className={labelBase}>
            <Calendar className="w-3 h-3 shrink-0" />
            <span>Check-out {nights > 0 ? `· ${nights}N` : ''}</span>
          </label>
          <input
            id="bw-checkout"
            type="date"
            value={searchCriteria.checkOut}
            min={searchCriteria.checkIn}
            onChange={(e) => setSearchCriteria((prev) => ({ ...prev, checkOut: e.target.value }))}
            required
            className={`w-full bg-transparent py-0.5 text-[15px] font-medium tabular-nums focus:outline-none cursor-pointer ${
              isDark ? 'text-[#FCFBF8] [color-scheme:dark]' : 'text-[#081224] [color-scheme:light]'
            }`}
          />
          <p className={subtextBase}>
            {formatReadableDate(searchCriteria.checkOut)}
            {nights > 0 ? ` · ${nights} ${nights === 1 ? 'Night' : 'Nights'}` : ''}
          </p>
        </div>

        {/* ADULTS */}
        <div className={cellBase}>
          <label htmlFor="bw-adults" className={labelBase}>
            <Users className="w-3 h-3 shrink-0" />
            <span>Adults</span>
          </label>
          <div className="relative flex items-center">
            <select
              id="bw-adults"
              value={searchCriteria.adults}
              onChange={(e) =>
                setSearchCriteria((prev) => ({ ...prev, adults: Number(e.target.value) }))
              }
              className={selectBase}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`w-3.5 h-3.5 pointer-events-none absolute right-0 ${chevronColor}`}
            />
          </div>
          <p className={subtextBase}>Ages 13+</p>
        </div>

        {/* CHILDREN */}
        <div className={cellBase}>
          <label htmlFor="bw-children" className={labelBase}>
            <span>Children</span>
          </label>
          <div className="relative flex items-center">
            <select
              id="bw-children"
              value={searchCriteria.children}
              onChange={(e) =>
                setSearchCriteria((prev) => ({ ...prev, children: Number(e.target.value) }))
              }
              className={selectBase}
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Child' : 'Children'}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`w-3.5 h-3.5 pointer-events-none absolute right-0 ${chevronColor}`}
            />
          </div>
          <p className={subtextBase}>Ages 0–12</p>
        </div>

        {/* ROOMS */}
        <div className={cellBase}>
          <label htmlFor="bw-rooms" className={labelBase}>
            <BedDouble className="w-3 h-3 shrink-0" />
            <span>Rooms</span>
          </label>
          <div className="relative flex items-center">
            <select
              id="bw-rooms"
              value={searchCriteria.roomsCount}
              onChange={(e) =>
                setSearchCriteria((prev) => ({ ...prev, roomsCount: Number(e.target.value) }))
              }
              className={selectBase}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Room' : 'Rooms'}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`w-3.5 h-3.5 pointer-events-none absolute right-0 ${chevronColor}`}
            />
          </div>
          <p className={subtextBase}>Units</p>
        </div>

        {/* PREFERENCE */}
        <div className={cellBase}>
          <label htmlFor="bw-category" className={labelBase}>
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Preference</span>
          </label>
          <div className="relative flex items-center">
            <select
              id="bw-category"
              value={searchCriteria.roomCategory}
              onChange={(e) =>
                setSearchCriteria((prev) => ({
                  ...prev,
                  roomCategory: e.target.value as RoomCategory | 'All',
                }))
              }
              className={selectBase}
            >
              <option value="All">All Suites</option>
              <option value="Standard">Standard</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Executive">Executive</option>
              <option value="Suite">Signature Suite</option>
              <option value="Presidential Suite">Presidential</option>
            </select>
            <ChevronDown
              className={`w-3.5 h-3.5 pointer-events-none absolute right-0 ${chevronColor}`}
            />
          </div>
          <p className={subtextBase}>Suite Collection</p>
        </div>

        {/* FLUSH LUXURY CTA */}
        <div className="col-span-2 lg:col-span-1 flex">
          <button
            type="submit"
            className={
              isDark
                ? 'group w-full h-full px-6 py-4 lg:py-0 bg-gradient-to-br from-[#C5A25D] via-[#D2B273] to-[#B9944C] text-[#081224] hover:from-[#D5B679] hover:to-[#C5A25D] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer'
                : 'group w-full h-full px-6 py-4 lg:py-0 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer'
            }
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase whitespace-nowrap">
              <span>Check Availability</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                  isDark ? 'text-[#081224]' : 'text-[#DFC388]'
                }`}
              />
            </span>
            <span
              className={`text-[11px] tabular-nums ${
                isDark ? 'text-[#081224]/75 font-medium' : 'text-[#DFC388]/85'
              }`}
            >
              {nights > 0 ? `${nights}N` : 'Direct'} · {totalGuests}{' '}
              {totalGuests === 1 ? 'Guest' : 'Guests'}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
