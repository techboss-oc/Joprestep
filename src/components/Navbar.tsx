import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { PageRoute } from '../types/hotel';
import { JoprestepLogo } from './BrandMark';

export function Navbar() {
  const { currentPage, navigate, isStaff } = useHotel();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isHeroOverlay = currentPage === 'home' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (currentPage === 'menu' || currentPage === 'admin') {
    return null;
  }

  const primaryLinks: Array<{ label: string; page: PageRoute }> = [
    { label: 'Rooms', page: 'rooms' },
    { label: 'Dining', page: 'dining' },
    { label: 'Experiences', page: 'experiences' },
    { label: 'Offers', page: 'offers' },
    { label: 'Contact', page: 'contact' },
  ];

  const secondaryLinks: Array<{ label: string; page: PageRoute }> = [
    { label: 'About Us', page: 'about' },
    { label: 'Events & Conferences', page: 'events' },
    { label: 'Photo Gallery', page: 'gallery' },
    { label: 'QR Digital Menu', page: 'menu' },
    { label: 'Guest Portal', page: 'portal' },
    { label: isStaff ? 'Hotel Management' : 'Staff Admin Portal', page: 'admin' },
  ];

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    setMoreOpen(false);
    navigate(page);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 no-print ${
          isHeroOverlay
            ? 'bg-gradient-to-b from-[#081224]/85 via-[#081224]/45 to-transparent text-[#FCFBF8]'
            : 'bg-[#FCFBF8]/95 backdrop-blur-md text-[#081224] border-b border-[#081224]/10'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#C5A25D] focus-visible:outline-offset-4"
            aria-label="JOPRESTEP HOTELS LIMITED Home"
          >
            <JoprestepLogo variant={isHeroOverlay ? 'light' : 'dark'} compact />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {primaryLinks.map((item) => {
              const active = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A25D] ${
                    active
                      ? isHeroOverlay
                        ? 'text-[#DFC388]'
                        : 'text-[#A68545]'
                      : isHeroOverlay
                      ? 'text-[#FCFBF8]/90 hover:text-[#DFC388]'
                      : 'text-[#081224]/80 hover:text-[#081224]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C5A25D]" />
                  )}
                </button>
              );
            })}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isHeroOverlay
                    ? 'text-[#FCFBF8]/90 hover:text-[#DFC388]'
                    : 'text-[#081224]/80 hover:text-[#081224]'
                }`}
              >
                <span>Explore</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-3 w-56 bg-[#FCFBF8] text-[#081224] border border-[#081224]/12 shadow-xl py-2"
                  >
                    {secondaryLinks.map((sec) => (
                      <button
                        key={sec.page}
                        type="button"
                        onClick={() => handleNav(sec.page)}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-[#F8F6F1] flex items-center justify-between ${
                          currentPage === sec.page ? 'text-[#A68545] font-semibold' : 'text-[#081224]/85'
                        }`}
                      >
                        <span>{sec.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('booking')}
              className={`px-5 py-2.5 text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A25D] ${
                isHeroOverlay
                  ? 'bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679]'
                  : 'bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D]'
              }`}
            >
              Book Now
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#081224] text-[#FCFBF8] flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <JoprestepLogo variant="light" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#DFC388]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="py-8 grid grid-cols-1 gap-4">
                {[...primaryLinks, ...secondaryLinks].map((item, idx) => (
                  <motion.button
                    key={item.page}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    type="button"
                    onClick={() => handleNav(item.page)}
                    className={`text-left font-serif text-2xl py-1 transition-colors ${
                      currentPage === item.page ? 'text-[#DFC388]' : 'text-[#FCFBF8] hover:text-[#DFC388]'
                    }`}
                  >
                    {item.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={() => handleNav('booking')}
                className="w-full py-3.5 bg-[#C5A25D] text-[#081224] font-semibold text-sm tracking-wide"
              >
                Book Your Stay
              </button>
              <p className="text-xs text-slate-400 text-center">
                JOPRESTEP HOTELS LIMITED · Direct Reservations
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
