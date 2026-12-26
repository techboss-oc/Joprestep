import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Heart, Maximize2, Users, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { Room, RoomCategory } from '../types/hotel';
import { formatCurrency, getAvailableUnitsForRoom } from '../utils/bookingEngine';
import { BookingWidget } from '../components/BookingWidget';
import { SafeImage } from '../components/BrandMark';

const CATEGORIES: Array<RoomCategory | 'All'> = [
  'All',
  'Standard',
  'Deluxe',
  'Executive',
  'Suite',
  'Presidential Suite',
];

export function RoomsPage() {
  const {
    rooms,
    bookings,
    currency,
    searchCriteria,
    setSearchCriteria,
    selectedRoomId,
    setSelectedRoomId,
    navigate,
    userProfile,
    toggleFavouriteRoom,
  } = useHotel();

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (r.status === 'inactive') return false;
      if (searchCriteria.roomCategory !== 'All' && r.category !== searchCriteria.roomCategory) {
        return false;
      }
      return true;
    });
  }, [rooms, searchCriteria.roomCategory]);

  const activeDetailRoom: Room | null = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || null,
    [rooms, selectedRoomId],
  );

  const startBooking = (roomId: string) => {
    setSelectedRoomId(roomId);
    navigate('booking');
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10">
        {/* Page Header */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Rooms & Suites · Sample Inventory Editable in Admin
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Architectural Sanctuaries
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Browse available categories with live inventory verification for your chosen dates. All
            room types, rates, photography, and amenities are managed from the Hotel Admin Dashboard.
          </p>
        </div>

        {/* Inline Booking Search Bar */}
        <div className="mb-10">
          <BookingWidget variant="inline" onSearch={() => undefined} />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-[#081224]/10">
          {CATEGORIES.map((cat) => {
            const active = searchCriteria.roomCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSearchCriteria((prev) => ({ ...prev, roomCategory: cat }))}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#081224] text-[#FCFBF8]'
                    : 'bg-white text-[#081224]/75 border border-[#081224]/12 hover:border-[#081224]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredRooms.map((room) => {
            const availableUnits = getAvailableUnitsForRoom(
              room,
              bookings,
              searchCriteria.checkIn,
              searchCriteria.checkOut,
            );
            const isFav = userProfile?.favouriteRoomIds?.includes(room.id) || false;

            return (
              <article
                key={room.id}
                className="bg-white border border-[#081224]/10 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#081224]">
                    <SafeImage
                      src={room.images[0]}
                      alt={room.name}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                    />
                    <button
                      type="button"
                      onClick={() => void toggleFavouriteRoom(room.id)}
                      aria-label={isFav ? `Remove ${room.name} from favourites` : `Save ${room.name} to favourites`}
                      className="absolute top-4 right-4 w-10 h-10 bg-[#081224]/75 text-[#FCFBF8] hover:text-[#DFC388] flex items-center justify-center transition-colors"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-[#C5A25D] text-[#C5A25D]' : ''}`} />
                    </button>
                  </div>

                  <div className="p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>
                        {room.category} · {room.sizeSqm} m² · {room.bedConfiguration}
                      </span>
                      <span
                        className={`font-medium ${
                          room.status === 'maintenance'
                            ? 'text-amber-700'
                            : availableUnits > 0
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {room.status === 'maintenance'
                          ? 'Under Maintenance'
                          : availableUnits > 0
                          ? `${availableUnits} Available`
                          : 'Sold Out for Dates'}
                      </span>
                    </div>

                    <h2 className="font-serif text-3xl text-[#081224] mb-3">{room.name}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {room.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 pb-5 border-b border-[#081224]/8">
                      {room.amenities.slice(0, 5).map((am) => (
                        <span key={am} className="inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-[#A68545]" />
                          <span>{am}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-7 pb-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#081224] tabular-nums">
                      {formatCurrency(room.nightlyRate, currency)}
                      <span className="font-sans text-xs font-normal text-slate-500 ml-1">
                        / night
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Max {room.maxAdults} Adults, {room.maxChildren} Children
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveImageIdx(0);
                        setSelectedRoomId(room.id);
                      }}
                      className="px-4 py-2.5 border border-[#081224]/20 text-xs font-semibold text-[#081224] hover:border-[#081224] transition-colors whitespace-nowrap"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      disabled={availableUnits < 1}
                      onClick={() => startBooking(room.id)}
                      className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] disabled:opacity-45 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <span>Book This Room</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Immersive Room Detail Modal */}
      <AnimatePresence>
        {activeDetailRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#081224]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="bg-[#FCFBF8] text-[#081224] max-w-4xl w-full border border-[#C5A25D]/30 shadow-2xl overflow-hidden my-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#081224] text-[#FCFBF8]">
                <div>
                  <p className="text-[11px] text-[#DFC388] uppercase tracking-widest">
                    {activeDetailRoom.category}
                  </p>
                  <h2 className="font-serif text-2xl">{activeDetailRoom.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRoomId(null)}
                  aria-label="Close room details"
                  className="p-2 text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto space-y-6">
                {/* Photo Gallery */}
                <div className="space-y-3">
                  <div className="aspect-[16/9] bg-[#081224] overflow-hidden">
                    <SafeImage
                      src={activeDetailRoom.images[activeImageIdx] || activeDetailRoom.images[0]}
                      alt={activeDetailRoom.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {activeDetailRoom.images.length > 1 && (
                    <div className="flex gap-3">
                      {activeDetailRoom.images.map((img, i) => (
                        <button
                          key={img + i}
                          type="button"
                          onClick={() => setActiveImageIdx(i)}
                          className={`w-24 aspect-[4/3] overflow-hidden border-2 ${
                            i === activeImageIdx ? 'border-[#C5A25D]' : 'border-transparent opacity-70'
                          }`}
                        >
                          <SafeImage src={img} alt={`${activeDetailRoom.name} view ${i + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#081224]/10 text-xs">
                  <div>
                    <p className="text-slate-500 flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-[#A68545]" /> Floor Area
                    </p>
                    <p className="font-semibold text-[#081224] mt-1 tabular-nums">{activeDetailRoom.sizeSqm} m²</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Bedding</p>
                    <p className="font-semibold text-[#081224] mt-1">{activeDetailRoom.bedConfiguration}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#A68545]" /> Occupancy
                    </p>
                    <p className="font-semibold text-[#081224] mt-1">
                      {activeDetailRoom.maxAdults} Adults · {activeDetailRoom.maxChildren} Children
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Nightly Rate</p>
                    <p className="font-mono font-semibold text-[#081224] mt-1 tabular-nums">
                      {formatCurrency(activeDetailRoom.nightlyRate, currency)}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeDetailRoom.description}
                </p>

                <div>
                  <h3 className="font-serif text-xl text-[#081224] mb-3">Room Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-700">
                    {activeDetailRoom.amenities.map((am) => (
                      <div key={am} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#A68545] shrink-0" />
                        <span>{am}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#081224]/10 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    Selected Stay: {searchCriteria.checkIn} to {searchCriteria.checkOut} ·{' '}
                    <strong className="text-[#081224]">
                      {getAvailableUnitsForRoom(
                        activeDetailRoom,
                        bookings,
                        searchCriteria.checkIn,
                        searchCriteria.checkOut,
                      )}{' '}
                      unit(s) available
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => startBooking(activeDetailRoom.id)}
                    className="px-6 py-3 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold inline-flex items-center gap-2"
                  >
                    <span>Proceed to Reserve</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
