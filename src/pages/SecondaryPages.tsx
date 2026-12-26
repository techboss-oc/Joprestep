import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { ConciergeRequest, GalleryItem } from '../types/hotel';
import { isValidEmail } from '../utils/bookingEngine';
import { SafeImage } from '../components/BrandMark';
import { HotelMap } from '../components/HotelMap';
import { HOTEL_IMAGES } from '../data/seedData';

/* ==================== ABOUT US ==================== */
export function AboutPage() {
  const { cmsContent, navigate } = useHotel();

  const values = [
    {
      num: '01',
      title: 'Architectural Restraint',
      text: 'Calm spatial proportion, natural travertine, midnight navy, and warm champagne finishes designed for restful clarity.',
    },
    {
      num: '02',
      title: 'Anticipatory Service',
      text: 'Warm, attentive Nigerian and international hospitality that remembers guest preferences without intrusion.',
    },
    {
      num: '03',
      title: 'Culinary Integrity',
      text: 'Locally sourced seasonal ingredients elevated through disciplined technique and thoughtful pairing.',
    },
    {
      num: '04',
      title: 'Modern Convenience',
      text: 'Real-time online reservations, contactless QR digital menus, and seamless digital receipts.',
    },
  ];

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase">
              About JOPRESTEP HOTELS LIMITED
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] leading-[1.08]">
              Every Step Designed for Distinction
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{cmsContent.aboutStory}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{cmsContent.aboutPhilosophy}</p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] bg-[#081224] overflow-hidden">
            <SafeImage
              src={HOTEL_IMAGES.heroExterior}
              alt="JOPRESTEP HOTELS LIMITED architecture"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#081224] text-[#FCFBF8] p-8 sm:p-10 space-y-3">
            <p className="text-xs tracking-[0.2em] text-[#DFC388] uppercase">Our Mission</p>
            <h2 className="font-serif text-3xl">Purposeful Hospitality</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{cmsContent.aboutMission}</p>
          </div>
          <div className="bg-white border border-[#081224]/10 p-8 sm:p-10 space-y-3">
            <p className="text-xs tracking-[0.2em] text-[#A68545] uppercase">Our Vision</p>
            <h2 className="font-serif text-3xl text-[#081224]">Enduring Standard</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{cmsContent.aboutVision}</p>
          </div>
        </div>

        {/* Brand Values */}
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#081224] mb-8">Brand Pillars</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => (
              <div key={v.num} className="bg-white border border-[#081224]/10 p-6 space-y-3">
                <p className="font-mono text-xs text-[#A68545]">{v.num}.</p>
                <h3 className="font-serif text-2xl text-[#081224]">{v.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Story Timeline */}
        <div className="bg-white border border-[#081224]/10 p-8 sm:p-12">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-2">
            Editable Brand Milestones
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#081224] mb-8">Our Journey</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cmsContent.timeline.map((step) => (
              <div key={step.phase} className="pt-5 border-t border-[#C5A25D]/45 space-y-2">
                <p className="font-mono text-xs text-[#A68545]">{step.phase}</p>
                <h3 className="font-serif text-2xl text-[#081224]">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-2">
                Executive Team · Editable in Admin CMS
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#081224]">Hotel Leadership</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="text-xs font-semibold text-[#081224] hover:text-[#A68545] inline-flex items-center gap-1"
            >
              <span>Connect With Management</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cmsContent.leadership.map((leader) => (
              <div key={leader.id} className="bg-white border border-[#081224]/10 p-7 space-y-3">
                <p className="text-xs text-[#A68545] font-medium">{leader.role}</p>
                <h3 className="font-serif text-2xl text-[#081224]">{leader.name}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== EXPERIENCES & FACILITIES ==================== */
export function ExperiencesPage() {
  const { facilities, navigate } = useHotel();
  const confirmed = facilities.filter((f) => f.confirmed);

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-12">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Confirmed Facilities · Controlled via Admin CMS
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Experiences & Facilities
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Only facilities confirmed by hotel administration appear on this page. Manage active
            offerings and operating hours anytime from the Admin Dashboard.
          </p>
        </div>

        <div className="space-y-10">
          {confirmed.map((fac, idx) => (
            <div
              key={fac.id}
              className="bg-white border border-[#081224]/10 grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden"
            >
              <div className={`lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#081224] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <SafeImage src={fac.imageUrl} alt={fac.name} className="w-full h-full object-cover" />
              </div>
              <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-4">
                <p className="text-xs tracking-[0.18em] text-[#A68545] uppercase">{fac.category}</p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#081224]">{fac.name}</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {fac.description}
                </p>
                <p className="text-xs text-slate-500 pt-2">Operating Hours: {fac.hours}</p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => navigate('contact')}
                    className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold hover:bg-[#0F1F3D]"
                  >
                    Inquire With Concierge
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== GALLERY & LIGHTBOX ==================== */
export function GalleryPage() {
  const { gallery } = useHotel();
  const [category, setCategory] = useState<'All' | GalleryItem['category']>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const categories: Array<'All' | GalleryItem['category']> = [
    'All',
    'Architecture',
    'Rooms',
    'Restaurant',
    'Facilities',
    'Events',
  ];

  const items = category === 'All' ? gallery : gallery.filter((g) => g.category === category);

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Visual Portfolio
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Hotel Gallery
          </h1>
          <p className="text-base text-slate-600">
            Explore our interiors, dining salons, wellness spaces, and grand event venues.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#081224] text-[#FCFBF8]'
                  : 'bg-white border border-[#081224]/15 text-[#081224]/80 hover:border-[#081224]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group block w-full break-inside-avoid bg-white border border-[#081224]/10 overflow-hidden text-left"
            >
              <div className="overflow-hidden bg-[#081224]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] text-[#A68545]">{item.category}</p>
                <p className="font-serif text-xl text-[#081224]">{item.title}</p>
                <p className="text-xs text-slate-500 mt-1">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#081224]/95 flex items-center justify-center p-6"
            onClick={() => setLightboxItem(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 p-2 text-[#FCFBF8] hover:text-[#DFC388]"
            >
              <X className="w-7 h-7" />
            </button>
            <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
              <div className="text-center text-[#FCFBF8]">
                <p className="text-xs text-[#DFC388]">{lightboxItem.category}</p>
                <p className="font-serif text-2xl">{lightboxItem.title}</p>
                <p className="text-xs text-slate-300 mt-1">{lightboxItem.caption}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==================== SPECIAL OFFERS ==================== */
export function OffersPage() {
  const { offers, navigate, notify } = useHotel();
  const activeOffers = offers.filter((o) => o.active);

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Special Offers · Editable in Admin Dashboard
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Curated Stays & Seasonal Privileges
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Discover weekend escapes, honeymoon celebrations, corporate retainers, and extended-stay
            benefits. Apply any active promo code during checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {activeOffers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white border border-[#081224]/10 p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{offer.category} Package</span>
                  <span className="font-mono font-semibold text-[#A68545]">
                    {offer.discountPercent}% Off
                  </span>
                </div>
                <h2 className="font-serif text-3xl text-[#081224]">{offer.title}</h2>
                <p className="text-sm text-slate-700 font-medium">{offer.summary}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{offer.details}</p>
              </div>

              <div className="pt-5 border-t border-[#081224]/10 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs">
                  <p className="text-slate-500">Promo Code</p>
                  <p className="font-mono text-sm font-bold text-[#081224]">{offer.promoCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    notify(`Use promo code ${offer.promoCode} at checkout.`);
                    navigate('booking');
                  }}
                  className="px-5 py-2.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold inline-flex items-center gap-2"
                >
                  <span>Reserve With Offer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== EVENTS & CONFERENCES ==================== */
export function EventsPage() {
  const { eventSpaces, submitEventInquiry } = useHotel();
  const [organizerName, setOrganizerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [spaceName, setSpaceName] = useState(eventSpaces[0]?.name || 'Grand Ballroom');
  const [eventDate, setEventDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [guestCount, setGuestCount] = useState(80);
  const [eventType, setEventType] = useState('Executive Conference');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizerName.trim() || !isValidEmail(email)) return;
    await submitEventInquiry({
      id: `evt-${Date.now()}`,
      organizerName: organizerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      organization: organization.trim(),
      spaceName,
      eventDate,
      guestCount,
      eventType,
      notes: notes.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-16">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Meetings, Galas & Celebrations
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Events & Conferences
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Host diplomatic summits, executive board meetings, and black-tie celebrations in
            purpose-built architectural spaces backed by dedicated banqueting teams.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {eventSpaces.map((space) => (
            <div key={space.id} className="bg-white border border-[#081224]/10 flex flex-col justify-between">
              <div>
                <div className="aspect-[4/3] bg-[#081224] overflow-hidden">
                  <SafeImage src={space.imageUrl} alt={space.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-xs text-[#A68545] tabular-nums">
                    {space.sizeSqm} m² · Banquet {space.capacityBanquet} · Theater {space.capacityTheater}
                  </p>
                  <h2 className="font-serif text-2xl text-[#081224]">{space.name}</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{space.description}</p>
                  <ul className="space-y-1.5 pt-2 text-xs text-slate-700">
                    {space.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#A68545]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="p-6 pt-0">
                <a
                  href="#event-quote"
                  onClick={() => setSpaceName(space.name)}
                  className="block text-center py-2.5 bg-[#081224] text-[#FCFBF8] text-xs font-semibold hover:bg-[#0F1F3D]"
                >
                  Request Quotation for Space
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Quotation Form */}
        <section id="event-quote" className="bg-white border border-[#081224]/10 p-8 sm:p-12">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl text-[#081224] mb-2">Request an Event Quotation</h2>
            <p className="text-sm text-slate-600 mb-8">
              Share your event date, expected attendance, and space preference. Our Events Desk
              responds with a tailored proposal.
            </p>

            {submitted ? (
              <div className="p-6 bg-[#F8F6F1] border border-[#C5A25D]/40 space-y-2">
                <p className="flex items-center gap-2 font-serif text-2xl text-[#081224]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Quotation Request Submitted</span>
                </p>
                <p className="text-sm text-slate-600">
                  Thank you, {organizerName}. Your inquiry for {spaceName} on {eventDate} is logged.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ev-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Organizer Full Name *
                  </label>
                  <input
                    id="ev-name"
                    type="text"
                    required
                    value={organizerName}
                    onChange={(e) => setOrganizerName(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-org" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    id="ev-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Work Email *
                  </label>
                  <input
                    id="ev-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="ev-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-space" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Preferred Space
                  </label>
                  <select
                    id="ev-space"
                    value={spaceName}
                    onChange={(e) => setSpaceName(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  >
                    {eventSpaces.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ev-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Event Type
                  </label>
                  <select
                    id="ev-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  >
                    <option>Executive Conference</option>
                    <option>Board Meeting</option>
                    <option>Wedding Reception / Gala</option>
                    <option>Product Launch</option>
                    <option>Private Celebration</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ev-date" className="flex items-center gap-1 text-xs font-medium text-slate-700 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#A68545]" /> Event Date *
                  </label>
                  <input
                    id="ev-date"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="ev-guests" className="flex items-center gap-1 text-xs font-medium text-slate-700 mb-1.5">
                    <Users className="w-3.5 h-3.5 text-[#A68545]" /> Expected Guests *
                  </label>
                  <input
                    id="ev-guests"
                    type="number"
                    min={5}
                    max={2000}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ev-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Catering, AV, or Room Block Notes
                  </label>
                  <textarea
                    id="ev-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-7 py-3 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold tracking-wide"
                  >
                    Request a Quotation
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

/* ==================== CONTACT US & CONCIERGE ==================== */
export function ContactPage() {
  const { cmsContent, submitConciergeRequest } = useHotel();
  const [reqType, setReqType] = useState<ConciergeRequest['type']>('contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(cmsContent.faqs[0]?.id || null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || message.trim().length < 5) return;
    await submitConciergeRequest({
      id: `conc-${Date.now()}`,
      type: reqType,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim() || reqType,
      message: message.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    setSent(true);
    setMessage('');
  };

  const whatsappLink = `https://wa.me/${cmsContent.contact.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello JOPRESTEP HOTELS LIMITED Concierge, I would like to inquire about a reservation.',
  )}`;

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 space-y-16">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.22em] text-[#A68545] uppercase mb-3">
            Concierge & Direct Assistance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#081224] mb-4">
            Contact Us
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Reach our reservations, corporate bookings, airport transfer, housekeeping, or lost &amp;
            found desk. All contact details are configurable in the Admin Content Studio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Cards + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#081224] text-[#FCFBF8] p-7 space-y-4 text-sm">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#DFC388] shrink-0 mt-1" />
                <span>
                  {cmsContent.contact.address}
                  <br />
                  <span className="text-slate-300">{cmsContent.contact.cityCountry}</span>
                </span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#DFC388] shrink-0" />
                <span>{cmsContent.contact.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#DFC388] shrink-0" />
                <span>{cmsContent.contact.reservationsEmail}</span>
              </p>
              <div className="pt-3">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-[#C5A25D] text-[#081224] font-semibold text-xs inline-flex items-center justify-center gap-2 hover:bg-[#D5B679]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message Concierge on WhatsApp</span>
                </a>
              </div>
            </div>

            <HotelMap heightClass="h-[340px]" />
          </div>

          {/* Multi-Service Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#081224]/10 p-8 sm:p-10">
            <h2 className="font-serif text-3xl text-[#081224] mb-2">Send a Direct Message</h2>
            <p className="text-sm text-slate-600 mb-6">
              Select the department or guest service you require.
            </p>

            {sent ? (
              <div className="p-6 bg-[#F8F6F1] border border-[#C5A25D]/40 space-y-2">
                <p className="flex items-center gap-2 font-serif text-2xl text-[#081224]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Inquiry Delivered</span>
                </p>
                <p className="text-sm text-slate-600">
                  Our concierge team has received your request and will respond promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-semibold text-[#081224] underline"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'contact', label: 'General Inquiry' },
                      { id: 'airport_transfer', label: 'Airport Pickup' },
                      { id: 'corporate', label: 'Corporate Booking' },
                      { id: 'housekeeping', label: 'Housekeeping' },
                      { id: 'lost_and_found', label: 'Lost & Found' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setReqType(tab.id)}
                      className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        reqType === tab.id
                          ? 'bg-[#081224] text-[#FCFBF8]'
                          : 'bg-[#F8F6F1] text-[#081224]/80 hover:bg-[#EEE9DE]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label htmlFor="ct-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="ct-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="ct-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Subject / Room or Flight Number
                    </label>
                    <input
                      id="ct-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ct-msg" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="ct-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your arrival time, request details, or inquiry..."
                    className="w-full border border-[#081224]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-7 py-3 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold tracking-wide"
                >
                  Submit Concierge Request
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQs */}
        <section className="max-w-4xl">
          <h2 className="font-serif text-3xl text-[#081224] mb-6">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#081224]/10 border-y border-[#081224]/10 bg-white">
            {cmsContent.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left gap-4"
                  >
                    <span className="font-medium text-sm text-[#081224]">{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#A68545] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ==================== PRIVACY & TERMS ==================== */
export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { settings } = useHotel();

  return (
    <div className="pt-24 sm:pt-28 pb-24 bg-[#F8F6F1] min-h-screen">
      <div className="max-w-3xl mx-auto px-6 sm:px-10 bg-white border border-[#081224]/10 p-8 sm:p-12 space-y-6">
        <p className="text-xs tracking-[0.2em] text-[#A68545] uppercase">
          JOPRESTEP HOTELS LIMITED · Editable Policy Template
        </p>
        <h1 className="font-serif text-4xl text-[#081224]">
          {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        {type === 'privacy' ? (
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              This policy template outlines how JOPRESTEP HOTELS LIMITED collects and protects guest
              reservation details, dining orders, and account preferences. Please have legal counsel
              review and finalize this copy in the Admin Dashboard prior to public launch.
            </p>
            <p>
              <strong>Payment Security:</strong> We never store payment card numbers or CVV data on
              our servers. Online payments are processed exclusively through configured PCI-DSS
              compliant gateways (Paystack or Flutterwave) with server-side signature verification.
            </p>
            <p>
              <strong>Location & Maps Services:</strong> Interactive location maps integrate Google
              Maps Platform features subject to the Google Maps End User Additional Terms of Service
              and Google Privacy Policy.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              <strong>Check-in & Check-out:</strong> Standard check-in is {settings.checkInTime} and
              check-out is {settings.checkOutTime}.
            </p>
            <p>
              <strong>Cancellation Policy:</strong> {settings.cancellationPolicy}
            </p>
            <p>
              <strong>Rates & Taxes:</strong> Displayed rates are subject to configured VAT (
              {settings.vatPercent}%) and hospitality service charge ({settings.serviceChargePercent}
              %), transparently itemized prior to reservation confirmation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
