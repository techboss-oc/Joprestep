import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, QrCode, Star, Utensils } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/bookingEngine';
import { BookingWidget } from '../components/BookingWidget';
import { SafeImage } from '../components/BrandMark';
import { HotelMap } from '../components/HotelMap';
import { HOTEL_IMAGES } from '../data/seedData';

export function HomePage() {
  const {
    cmsContent,
    rooms,
    facilities,
    offers,
    reviews,
    gallery,
    currency,
    navigate,
    setSelectedRoomId,
  } = useHotel();

  const featuredRooms = rooms.filter((r) => r.status === 'available').slice(0, 4);
  const confirmedFacilities = facilities.filter((f) => f.confirmed).slice(0, 4);
  const activeOffers = offers.filter((o) => o.active).slice(0, 3);
  const approvedReviews = reviews.filter((r) => r.approved).slice(0, 2);

  const openRoomAndBook = (roomId: string) => {
    setSelectedRoomId(roomId);
    navigate('booking');
  };

  const openRoomDetails = (roomId: string) => {
    setSelectedRoomId(roomId);
    navigate('rooms');
  };

  return (
    <div className="bg-[#F8F6F1] text-[#081224]">
      {/* 1. CINEMATIC FULL-SCREEN HERO */}
      <section className="relative min-h-[92vh] flex flex-col justify-between bg-[#081224] text-[#FCFBF8] overflow-hidden">
        <motion.div
          initial={{ scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <SafeImage
            src={cmsContent.heroImage || HOTEL_IMAGES.heroExterior}
            alt="JOPRESTEP HOTELS LIMITED illuminated architectural facade and staircase lobby"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050C1A] via-[#081224]/82 to-[#081224]/28" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081224] via-transparent to-[#081224]/55" />
        </motion.div>

        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 flex-1 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <h1 className="font-serif text-[clamp(2.6rem,5.2vw,4.5rem)] leading-[1.06] font-normal tracking-[-0.01em] text-[#FCFBF8] mb-6">
              {cmsContent.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-10">
              {cmsContent.heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('booking')}
                className="px-7 py-3.5 bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679] text-sm font-semibold tracking-wide transition-colors inline-flex items-center gap-2.5"
              >
                <span>Book Your Stay</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('rooms')}
                className="px-7 py-3.5 border border-[#FCFBF8]/35 text-[#FCFBF8] hover:border-[#DFC388] hover:text-[#DFC388] text-sm font-medium tracking-wide transition-colors"
              >
                Explore Our Hotel
              </button>
            </div>
          </motion.div>

          <motion.a
            href="#hotel-introduction"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="hidden sm:inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#DFC388]/90 hover:text-[#DFC388] mt-14 w-fit"
          >
            <span>Scroll to Discover</span>
            <ChevronDown className="w-4 h-4" />
          </motion.a>
        </div>

        {/* Integrated Floating Booking Widget */}
        <div className="relative z-20 max-w-[1360px] w-full mx-auto px-6 sm:px-10 pb-12 sm:pb-14">
          <BookingWidget variant="floating" />
        </div>
      </section>

      {/* 2. EDITORIAL INTRODUCTION */}
      <section id="hotel-introduction" className="max-w-[1360px] mx-auto px-6 sm:px-10 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase">
                Joprestep Philosophy
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.12] text-[#081224]">
                {cmsContent.introTitle}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {cmsContent.introBody}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#081224]/12">
              <div>
                <p className="font-serif text-3xl text-[#081224] tabular-nums">{rooms.length}</p>
                <p className="text-xs text-slate-500 mt-1">Suite Categories</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#081224] tabular-nums">24/7</p>
                <p className="text-xs text-slate-500 mt-1">Concierge Desk</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#081224] tabular-nums">QR</p>
                <p className="text-xs text-slate-500 mt-1">Digital Dining</p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#081224] hover:text-[#A68545] transition-colors border-b border-[#081224]/30 pb-1"
              >
                <span>Read Our Brand Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 grid grid-cols-12 gap-4"
          >
            <div className="col-span-7 overflow-hidden bg-[#081224]">
              <SafeImage
                src={HOTEL_IMAGES.presidentialLounge}
                alt="Presidential Suite living lounge"
                className="w-full h-full min-h-[340px] object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4">
              <div className="flex-1 overflow-hidden bg-[#081224]">
                <SafeImage
                  src={HOTEL_IMAGES.executiveBedroom}
                  alt="Executive Suite bedroom"
                  className="w-full h-full min-h-[160px] object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="bg-[#081224] text-[#FCFBF8] p-6">
                <p className="font-serif text-xl text-[#DFC388] mb-2">Direct Booking Guarantee</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Real-time room inventory, transparent Naira pricing, and instant booking references.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. FEATURED ROOMS & SUITES */}
      <section className="bg-[#FCFBF8] border-y border-[#081224]/8 py-20 lg:py-28">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
                Accommodations · Sample Catalogue
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#081224]">
                Rooms & Signature Suites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('rooms')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#081224] hover:text-[#A68545] transition-colors whitespace-nowrap"
            >
              <span>View All {rooms.length} Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredRooms.map((room, idx) => (
              <motion.article
                key={room.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06, duration: 0.5 }}
                className="group bg-white border border-[#081224]/10 flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#081224]">
                  <SafeImage
                    src={room.images[0]}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{room.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{room.sizeSqm} m²</span>
                      <span aria-hidden="true">·</span>
                      <span>{room.bedConfiguration}</span>
                      <span aria-hidden="true">·</span>
                      <span>Up to {room.maxAdults} Adults</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#081224] mb-3">
                      {room.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {room.description}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#081224]/10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-lg font-semibold text-[#081224] tabular-nums">
                        {formatCurrency(room.nightlyRate, currency)}
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5">/ night</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openRoomDetails(room.id)}
                        className="px-4 py-2 text-xs font-semibold text-[#081224] border border-[#081224]/20 hover:border-[#081224] transition-colors whitespace-nowrap"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openRoomAndBook(room.id)}
                        className="px-4 py-2 text-xs font-semibold bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] transition-colors whitespace-nowrap"
                      >
                        Book Room
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE RESTAURANT, BAR & QR DIGITAL MENU */}
      <section className="bg-[#081224] text-[#FCFBF8] py-20 lg:py-28">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 overflow-hidden">
            <SafeImage
              src={HOTEL_IMAGES.signatureDining}
              alt="JOPRESTEP Signature Restaurant and Bar"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-[0.22em] text-[#DFC388] uppercase">
              Culinary Destination
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl leading-[1.1]">
              {cmsContent.restaurant.name}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {cmsContent.restaurant.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-y border-white/12 text-xs">
              <div>
                <p className="text-[#DFC388] font-medium mb-1">Breakfast</p>
                <p className="text-slate-300">{cmsContent.restaurant.breakfastHours}</p>
              </div>
              <div>
                <p className="text-[#DFC388] font-medium mb-1">Lunch & Dinner</p>
                <p className="text-slate-300">{cmsContent.restaurant.lunchDinnerHours}</p>
              </div>
              <div>
                <p className="text-[#DFC388] font-medium mb-1">Champagne Bar</p>
                <p className="text-slate-300">{cmsContent.restaurant.barHours}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('menu')}
                className="px-6 py-3 bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                <span>Open QR Digital Menu</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('dining')}
                className="px-6 py-3 border border-white/25 text-[#FCFBF8] hover:border-[#DFC388] hover:text-[#DFC388] text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Utensils className="w-4 h-4" />
                <span>Reserve a Table</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPERIENCES, FACILITIES & SPECIAL OFFERS */}
      <section className="max-w-[1360px] mx-auto px-6 sm:px-10 py-20 lg:py-28 space-y-24">
        {/* Facilities */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
                Curated Amenities
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#081224]">
                Experiences & Facilities
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('experiences')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#081224] hover:text-[#A68545] transition-colors"
            >
              <span>Explore All Facilities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {confirmedFacilities.map((fac) => (
              <div key={fac.id} className="bg-white border border-[#081224]/10 flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#081224]">
                  <SafeImage
                    src={fac.imageUrl}
                    alt={fac.name}
                    className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#A68545] mb-1">{fac.category}</p>
                    <h3 className="font-serif text-xl text-[#081224] mb-2">{fac.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{fac.description}</p>
                  </div>
                  <p className="text-xs text-slate-500 pt-3 border-t border-[#081224]/8">
                    {fac.hours}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Special Offers */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
                Seasonal Privileges
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#081224]">
                Exclusive Packages & Offers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('offers')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#081224] hover:text-[#A68545] transition-colors"
            >
              <span>View All Offers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeOffers.map((offer) => (
              <div
                key={offer.id}
                className="bg-[#FCFBF8] border border-[#081224]/12 p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <span>{offer.category}</span>
                    <span className="font-mono font-semibold text-[#A68545]">
                      {offer.discountPercent}% Savings
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#081224] mb-3">{offer.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{offer.summary}</p>
                </div>
                <div className="pt-4 border-t border-[#081224]/10 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-600">
                    Code: <strong className="text-[#081224]">{offer.promoCode}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('booking')}
                    className="text-xs font-semibold text-[#081224] hover:text-[#A68545] inline-flex items-center gap-1"
                  >
                    <span>Book Package</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GUEST IMPRESSIONS & GALLERY PREVIEW */}
      <section className="bg-[#FCFBF8] border-y border-[#081224]/8 py-20">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase">
                Guest Perspectives
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#081224]">
                Voices From Our Guests
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Verified guest reviews are curated through the Hotel Management Portal. Signed-in
                guests may submit feedback directly after their stay.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {approvedReviews.map((rev) => (
                <blockquote
                  key={rev.id}
                  className="bg-white border border-[#081224]/10 p-7 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#C5A25D] mb-4" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="font-serif text-xl text-[#081224] leading-relaxed">
                      “{rev.comment}”
                    </p>
                  </div>
                  <footer className="text-xs text-slate-500 pt-4 border-t border-[#081224]/8">
                    <p className="font-semibold text-[#081224]">{rev.guestName}</p>
                    <p>{rev.stayLabel}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          {/* Gallery Strip */}
          <div>
            <div className="flex items-end justify-between mb-6">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#081224]">Architectural Gallery</h3>
              <button
                type="button"
                onClick={() => navigate('gallery')}
                className="text-xs font-semibold text-[#081224] hover:text-[#A68545] inline-flex items-center gap-1.5"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {gallery.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('gallery')}
                  className="group relative aspect-[4/3] overflow-hidden bg-[#081224] text-left"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081224]/80 via-transparent to-transparent flex items-end p-4">
                    <div>
                      <p className="text-[11px] text-[#DFC388]">{item.category}</p>
                      <p className="font-serif text-base text-[#FCFBF8]">{item.title}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. LOCATION & DIRECTIONS */}
      <section className="max-w-[1360px] mx-auto px-6 sm:px-10 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase">
              Arrival & Location
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#081224]">
              Find JOPRESTEP HOTELS LIMITED
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {cmsContent.contact.directionsSummary}
            </p>
            <div className="space-y-2 text-sm text-[#081224] pt-2">
              <p className="font-medium">{cmsContent.contact.address}</p>
              <p className="text-slate-600">{cmsContent.contact.cityCountry}</p>
              <p className="text-slate-600">{cmsContent.contact.phone}</p>
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold hover:bg-[#0F1F3D] transition-colors"
              >
                Contact Concierge
              </button>
              <button
                type="button"
                onClick={() => navigate('events')}
                className="px-5 py-2.5 border border-[#081224]/20 text-[#081224] text-xs font-semibold hover:border-[#081224] transition-colors"
              >
                Host an Event
              </button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <HotelMap heightClass="h-[380px]" />
          </div>
        </div>
      </section>
    </div>
  );
}
