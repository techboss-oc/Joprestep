import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { MenuCategory, OrderLineItem, RestaurantOrder } from '../types/hotel';
import { formatCurrency, generateOrderNumber } from '../utils/bookingEngine';
import { JoprestepLogo, SafeImage } from '../components/BrandMark';

const MENU_CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Starters',
  'Nigerian Classics',
  'Grill & Seafood',
  'Mains',
  'Desserts',
  'Signature Cocktails',
  'Wines & Champagne',
  'Non-Alcoholic',
];

export function DigitalMenuPage() {
  const {
    menuItems,
    qrCodes,
    activeQrSlug,
    settings,
    currency,
    orders,
    placeRestaurantOrder,
    navigate,
  } = useHotel();

  const matchedQr = useMemo(
    () => qrCodes.find((q) => q.slug === activeQrSlug) || null,
    [qrCodes, activeQrSlug],
  );

  const [venueFilter, setVenueFilter] = useState<'all' | 'restaurant' | 'bar'>(
    matchedQr?.venue === 'bar' ? 'bar' : 'all',
  );
  const [category, setCategory] = useState<'All' | MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<OrderLineItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [deliveryType, setDeliveryType] = useState<'table' | 'room_service' | 'bar'>(
    matchedQr?.venue === 'room_service'
      ? 'room_service'
      : matchedQr?.venue === 'bar'
      ? 'bar'
      : 'table',
  );
  const [locationLabel, setLocationLabel] = useState(matchedQr?.tableOrRoom || 'Table 04');
  const [notes, setNotes] = useState('');
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);

  const qrDisabled = matchedQr && !matchedQr.active;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (venueFilter === 'restaurant' && item.venue === 'bar') return false;
      if (venueFilter === 'bar' && item.venue === 'restaurant') return false;
      if (category !== 'All' && item.category !== category) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.dietaryTags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [menuItems, venueFilter, category, searchQuery]);

  const addToCart = (menuItemId: string, name: string, price: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === menuItemId);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { menuItemId, name, price, quantity: 1 }];
    });
  };

  const adjustQty = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const serviceCharge = Math.round((subtotal * settings.serviceChargePercent) / 100);
  const totalAmount = subtotal + serviceCharge;

  const activeOrder: RestaurantOrder | null = useMemo(
    () => orders.find((o) => o.id === trackedOrderId) || null,
    [orders, trackedOrderId],
  );

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !locationLabel.trim()) return;
    const newOrder: RestaurantOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      guestName: guestName.trim() || `Guest (${locationLabel.trim()})`,
      deliveryType,
      locationLabel: locationLabel.trim(),
      items: cart,
      subtotal,
      serviceCharge,
      totalAmount,
      currency,
      notes: notes.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    await placeRestaurantOrder(newOrder);
    setTrackedOrderId(newOrder.id);
    setCart([]);
    setNotes('');
    setCartOpen(false);
  };

  if (qrDisabled) {
    return (
      <div className="min-h-screen bg-[#081224] text-[#FCFBF8] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#C5A25D]/30 bg-[#0F1F3D] p-8 text-center space-y-4">
          <JoprestepLogo variant="light" className="justify-center" />
          <h1 className="font-serif text-2xl">QR Menu Temporarily Inactive</h1>
          <p className="text-sm text-slate-300">
            This table or venue QR code ({matchedQr.label}) has been paused by restaurant
            management. Please ask your server for assistance.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-5 py-2.5 bg-[#C5A25D] text-[#081224] text-xs font-semibold"
          >
            Return to Hotel Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#081224] pb-28">
      {/* Dedicated Mobile-First Dining Header */}
      <header className="sticky top-0 z-30 bg-[#081224] text-[#FCFBF8] border-b border-[#C5A25D]/25">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('dining')}
              aria-label="Back to Restaurant"
              className="p-2 text-slate-300 hover:text-[#DFC388] shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="truncate">
              <p className="font-serif text-lg leading-tight text-[#FCFBF8] truncate">
                JOPRESTEP Digital Menu
              </p>
              <p className="text-[11px] text-[#DFC388] truncate">
                {matchedQr ? `${matchedQr.label} · ${matchedQr.tableOrRoom || ''}` : 'Restaurant, Bar & Room Service'}
              </p>
            </div>
          </div>

          {settings.enableOnlineFoodOrdering && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-3.5 py-2 bg-[#C5A25D] text-[#081224] text-xs font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Order ({cartCount})</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Live Order Tracker Banner */}
        {activeOrder && (
          <div className="bg-[#081224] text-[#FCFBF8] border border-[#C5A25D]/40 p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="font-serif text-xl">Order {activeOrder.orderNumber} Active</p>
                  <p className="text-xs text-slate-300 capitalize">
                    {activeOrder.deliveryType.replace('_', ' ')} · {activeOrder.locationLabel}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs uppercase text-[#DFC388] font-semibold">
                Status: {activeOrder.status}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1 pt-2">
              {(['new', 'accepted', 'preparing', 'ready', 'completed'] as const).map((st, idx) => {
                const orderIdx = ['new', 'accepted', 'preparing', 'ready', 'completed'].indexOf(
                  activeOrder.status,
                );
                const reached = idx <= orderIdx;
                return (
                  <div key={st} className="text-center">
                    <div className={`h-1 mb-1 ${reached ? 'bg-[#C5A25D]' : 'bg-white/15'}`} />
                    <span className={`text-[10px] capitalize ${reached ? 'text-[#DFC388]' : 'text-slate-500'}`}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode Notice when Ordering Disabled */}
        {!settings.enableOnlineFoodOrdering && (
          <div className="bg-white border border-[#081224]/12 px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-[#A68545] shrink-0" />
            <span>Menu Browsing Mode is active. Please place your selection with your server.</span>
          </div>
        )}

        {/* Search & Venue Switcher */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="menu-search" className="sr-only">
              Search dishes, drinks, or dietary notes
            </label>
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, cocktails, vegan, gluten-free..."
              className="w-full bg-white border border-[#081224]/15 pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#C5A25D]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-white border border-[#081224]/12 p-1">
              {(
                [
                  { id: 'all', label: 'All Menu' },
                  { id: 'restaurant', label: 'Restaurant' },
                  { id: 'bar', label: 'Bar & Drinks' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVenueFilter(v.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    venueFilter === v.id
                      ? 'bg-[#081224] text-[#FCFBF8]'
                      : 'text-slate-600 hover:text-[#081224]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  category === cat
                    ? 'bg-[#081224] text-[#FCFBF8] border-[#081224]'
                    : 'bg-white text-[#081224]/80 border-[#081224]/12 hover:border-[#081224]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items List */}
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const inCart = cart.find((c) => c.menuItemId === item.id);
            return (
              <article
                key={item.id}
                className={`bg-white border border-[#081224]/10 p-4 sm:p-5 flex gap-4 ${
                  !item.available ? 'opacity-60' : ''
                }`}
              >
                <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#081224] shrink-0 overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>{item.category}</span>
                      {item.chefRecommended && (
                        <span className="inline-flex items-center gap-1 text-[#A68545] font-semibold">
                          <Sparkles className="w-3 h-3" /> Chef’s Pick
                        </span>
                      )}
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl text-[#081224] leading-snug">
                      {item.name}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {item.description}
                    </p>
                    {(item.dietaryTags.length > 0 || item.allergens.length > 0) && (
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        {item.dietaryTags.join(' · ')}
                        {item.allergens.length > 0 && ` · Contains: ${item.allergens.join(', ')}`}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="font-mono text-sm sm:text-base font-semibold text-[#081224] tabular-nums">
                      {formatCurrency(item.price, currency)}
                    </span>

                    {!item.available ? (
                      <span className="text-xs font-medium text-rose-700">Unavailable Today</span>
                    ) : settings.enableOnlineFoodOrdering ? (
                      inCart ? (
                        <div className="inline-flex items-center border border-[#081224]/20">
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1.5 hover:bg-[#F8F6F1]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-mono font-semibold tabular-nums">
                            {inCart.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1.5 hover:bg-[#F8F6F1]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(item.id, item.name, item.price)}
                          className="px-4 py-1.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold whitespace-nowrap"
                        >
                          Add to Order
                        </button>
                      )
                    ) : (
                      <span className="text-xs text-emerald-700 font-medium">Available</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Mobile Floating Cart Bar */}
      {settings.enableOnlineFoodOrdering && cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 inset-x-4 max-w-4xl mx-auto z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full py-3.5 px-6 bg-[#081224] text-[#FCFBF8] border border-[#C5A25D]/40 shadow-2xl flex items-center justify-between text-sm font-semibold"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#DFC388]" />
              <span>View Order ({cartCount} items)</span>
            </span>
            <span className="font-mono text-[#DFC388] tabular-nums">
              {formatCurrency(totalAmount, currency)}
            </span>
          </button>
        </div>
      )}

      {/* Order Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-[#081224]/75 flex justify-end">
          <div className="w-full max-w-md bg-[#FCFBF8] h-full flex flex-col justify-between overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#081224]/10">
                <h2 className="font-serif text-2xl text-[#081224]">Your Dining Order</h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close order drawer"
                  className="p-2 text-slate-600 hover:text-[#081224]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Your order tray is empty. Select dishes or beverages from the menu.
                </p>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-5">
                  <div className="divide-y divide-[#081224]/8">
                    {cart.map((item) => (
                      <div key={item.menuItemId} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#081224] truncate">{item.name}</p>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {formatCurrency(item.price, currency)} × {item.quantity}
                          </p>
                        </div>
                        <div className="inline-flex items-center border border-[#081224]/15 shrink-0">
                          <button
                            type="button"
                            onClick={() => adjustQty(item.menuItemId, -1)}
                            className="p-1.5"
                            aria-label={`Remove one ${item.name}`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-mono">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.menuItemId, 1)}
                            className="p-1.5"
                            aria-label={`Add one ${item.name}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#081224]/10">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Service Type
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'table', label: 'Table' },
                            { id: 'room_service', label: 'Room Service' },
                            { id: 'bar', label: 'Bar Counter' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setDeliveryType(t.id)}
                            className={`py-2 text-xs font-semibold border ${
                              deliveryType === t.id
                                ? 'bg-[#081224] text-[#FCFBF8] border-[#081224]'
                                : 'bg-white border-[#081224]/15 text-[#081224]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ord-loc" className="block text-xs font-medium text-slate-700 mb-1">
                        {deliveryType === 'room_service' ? 'Suite / Room Number *' : 'Table / Seat Number *'}
                      </label>
                      <input
                        id="ord-loc"
                        type="text"
                        required
                        value={locationLabel}
                        onChange={(e) => setLocationLabel(e.target.value)}
                        placeholder={deliveryType === 'room_service' ? 'e.g. Suite 501' : 'e.g. Table 04'}
                        className="w-full bg-white border border-[#081224]/15 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="ord-guest" className="block text-xs font-medium text-slate-700 mb-1">
                        Guest Name
                      </label>
                      <input
                        id="ord-guest"
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Optional guest name"
                        className="w-full bg-white border border-[#081224]/15 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="ord-notes" className="block text-xs font-medium text-slate-700 mb-1">
                        Kitchen Notes / Allergies
                      </label>
                      <textarea
                        id="ord-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full bg-white border border-[#081224]/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs pt-4 border-t border-[#081224]/10">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-mono tabular-nums">{formatCurrency(subtotal, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Service Charge ({settings.serviceChargePercent}%)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(serviceCharge, currency)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-base text-[#081224] pt-2">
                      <span>Total</span>
                      <span className="font-mono tabular-nums">{formatCurrency(totalAmount, currency)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#081224] text-[#FCFBF8] hover:bg-[#0F1F3D] text-xs font-semibold tracking-wide"
                  >
                    Submit Order to Kitchen
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
