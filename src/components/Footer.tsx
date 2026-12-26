import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { CurrencyCode, PageRoute } from '../types/hotel';
import { isValidEmail } from '../utils/bookingEngine';
import { JoprestepLogo } from './BrandMark';

export function Footer() {
  const { currentPage, navigate, cmsContent, currency, setCurrency, subscribeNewsletter } = useHotel();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'done'>('idle');

  if (currentPage === 'menu' || currentPage === 'admin') {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      return;
    }
    await subscribeNewsletter(email);
    setEmail('');
    setStatus('done');
  };

  const navCol1: Array<{ label: string; page: PageRoute }> = [
    { label: 'Home', page: 'home' },
    { label: 'About Joprestep', page: 'about' },
    { label: 'Rooms & Suites', page: 'rooms' },
    { label: 'Experiences & Facilities', page: 'experiences' },
    { label: 'Photo Gallery', page: 'gallery' },
  ];

  const navCol2: Array<{ label: string; page: PageRoute }> = [
    { label: 'Restaurant & Bar', page: 'dining' },
    { label: 'QR Digital Menu', page: 'menu' },
    { label: 'Special Offers', page: 'offers' },
    { label: 'Events & Conferences', page: 'events' },
    { label: 'Contact & Directions', page: 'contact' },
  ];

  const navCol3: Array<{ label: string; page: PageRoute }> = [
    { label: 'Book Your Stay', page: 'booking' },
    { label: 'Guest Account Portal', page: 'portal' },
    { label: 'Hotel Management Admin', page: 'admin' },
    { label: 'Privacy Policy', page: 'privacy' },
    { label: 'Terms & Conditions', page: 'terms' },
  ];

  return (
    <footer className="bg-[#081224] text-[#FCFBF8] border-t border-[#C5A25D]/20 no-print">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          <div className="lg:col-span-4 space-y-5">
            <JoprestepLogo variant="light" />
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {cmsContent.heroSubheadline}
            </p>
            <div className="space-y-2.5 text-xs text-slate-300 pt-2">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A25D] shrink-0 mt-0.5" />
                <span>
                  {cmsContent.contact.address}, {cmsContent.contact.cityCountry}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A25D] shrink-0" />
                <span>{cmsContent.contact.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A25D] shrink-0" />
                <span>{cmsContent.contact.reservationsEmail}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-serif text-lg text-[#DFC388] mb-4">The Hotel</h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {navCol1.map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => navigate(item.page)}
                    className="hover:text-[#DFC388] transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-serif text-lg text-[#DFC388] mb-4">Dining & Events</h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {navCol2.map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => navigate(item.page)}
                    className="hover:text-[#DFC388] transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div>
              <h2 className="font-serif text-lg text-[#DFC388] mb-2">Private Dispatches</h2>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Receive seasonal suite privileges, culinary previews, and direct booking invitations.
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="Enter your email address"
                  className="flex-1 bg-[#0F1F3D] border border-white/15 px-3.5 py-2.5 text-sm text-[#FCFBF8] placeholder:text-slate-400 focus:outline-none focus:border-[#C5A25D]"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="px-4 py-2.5 bg-[#C5A25D] text-[#081224] font-semibold text-xs hover:bg-[#D5B679] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
              {status === 'error' && (
                <p className="text-xs text-amber-300 mt-2">Please provide a valid email address.</p>
              )}
              {status === 'done' && (
                <p className="text-xs text-emerald-300 mt-2">Thank you for joining our guest list.</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
              <div>
                <p className="text-xs text-slate-400 mb-2">Portals & Legal</p>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {navCol3.map((item) => (
                    <li key={item.page}>
                      <button
                        type="button"
                        onClick={() => navigate(item.page)}
                        className="hover:text-[#DFC388] transition-colors"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <label htmlFor="footer-currency" className="block text-xs text-slate-400 mb-2">
                  Display Currency
                </label>
                <select
                  id="footer-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full bg-[#0F1F3D] border border-white/15 px-3 py-2 text-xs text-[#FCFBF8] focus:outline-none focus:border-[#C5A25D]"
                >
                  <option value="NGN">Nigerian Naira (₦ NGN)</option>
                  <option value="USD">US Dollar ($ USD)</option>
                  <option value="GBP">British Pound (£ GBP)</option>
                  <option value="EUR">Euro (€ EUR)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} JOPRESTEP HOTELS LIMITED. All rights reserved.</p>
          <p>Sample rates and placeholders are configurable from the Hotel Management Admin Dashboard.</p>
        </div>
      </div>
    </footer>
  );
}
