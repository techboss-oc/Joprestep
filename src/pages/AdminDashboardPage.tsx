import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  BedDouble,
  Bell,
  CalendarCheck,
  Database,
  Download,
  FileEdit,
  LayoutDashboard,
  LogIn,
  Plus,
  Printer,
  QrCode,
  Shield,
  Trash2,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type {
  BookingStatus,
  CurrencyCode,
  MenuCategory,
  MenuItem,
  OrderStatus,
  QRCodeConfig,
  Room,
  RoomCategory,
  StaffRole,
} from '../types/hotel';
import { formatCurrency, generateBookingReference } from '../utils/bookingEngine';
import { JoprestepLogo } from '../components/BrandMark';
import { HOTEL_IMAGES } from '../data/seedData';

type AdminTab =
  | 'overview'
  | 'rooms'
  | 'bookings'
  | 'restaurant'
  | 'cms'
  | 'staff'
  | 'finance';

export function AdminDashboardPage() {
  const {
    user,
    isStaff,
    staffRole,
    loginWithGoogle,
    navigate,
    rooms,
    bookings,
    menuItems,
    orders,
    tableReservations,
    qrCodes,
    offers,
    facilities,
    reviews,
    staffAccounts,
    auditLogs,
    cmsContent,
    settings,
    gateways,
    currency,
    saveRoom,
    deleteRoom,
    saveBooking,
    updateBooking,
    saveMenuItem,
    deleteMenuItem,
    updateOrderStatus,
    saveQRCode,
    deleteQRCode,
    saveOffer,
    saveFacility,
    approveReview,
    updateCMSContent,
    updateSettings,
    saveStaffAccount,
    seedFirestoreCatalog,
    notify,
  } = useHotel();

  const [previewUnlocked, setPreviewUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Booking Filters & Walk-in
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | BookingStatus>('all');
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInEmail, setWalkInEmail] = useState('');
  const [walkInRoomId, setWalkInRoomId] = useState(rooms[0]?.id || '');

  // Room creation form
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCategory, setNewRoomCategory] = useState<RoomCategory>('Deluxe');
  const [newRoomRate, setNewRoomRate] = useState(140000);
  const [newRoomUnits, setNewRoomUnits] = useState(4);

  // Menu item creation form
  const [newDishName, setNewDishName] = useState('');
  const [newDishCat, setNewDishCat] = useState<MenuCategory>('Mains');
  const [newDishVenue, setNewDishVenue] = useState<'restaurant' | 'bar' | 'both'>('restaurant');
  const [newDishPrice, setNewDishPrice] = useState(22000);

  // QR Code Generator state
  const [qrLabel, setQrLabel] = useState('');
  const [qrVenue, setQrVenue] = useState<QRCodeConfig['venue']>('table');
  const [qrTableOrRoom, setQrTableOrRoom] = useState('Table 08');
  const [qrImages, setQrImages] = useState<Record<string, string>>({});

  // CMS draft state
  const [cmsDraft, setCmsDraft] = useState(cmsContent);
  const [settingsDraft, setSettingsDraft] = useState(settings);

  // Staff creation form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('receptionist');

  useEffect(() => {
    setCmsDraft(cmsContent);
  }, [cmsContent]);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Generate QR PNG data URLs for every QRCodeConfig
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let mounted = true;
    const origin = window.location.origin;
    Promise.all(
      qrCodes.map(async (q) => {
        const url = `${origin}/menu?qr=${encodeURIComponent(q.slug)}`;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 240,
          margin: 2,
          color: { dark: '#081224', light: '#FFFFFF' },
        });
        return [q.id, dataUrl] as const;
      }),
    )
      .then((entries) => {
        if (!mounted) return;
        const map: Record<string, string> = {};
        entries.forEach(([k, v]) => {
          map[k] = v;
        });
        setQrImages(map);
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, [qrCodes]);

  // Computed KPI Metrics
  const todayISO = new Date().toISOString().slice(0, 10);
  const metrics = useMemo(() => {
    const totalUnits = rooms.reduce((sum, r) => sum + r.totalUnits, 0);
    const occupiedUnits = bookings
      .filter((b) => b.status === 'checked_in')
      .reduce((sum, b) => sum + b.roomsCount, 0);
    const arrivalsToday = bookings.filter(
      (b) => b.checkIn === todayISO && b.status !== 'cancelled',
    ).length;
    const departuresToday = bookings.filter(
      (b) => b.checkOut === todayISO && b.status !== 'cancelled',
    ).length;
    const pendingCount = bookings.filter((b) => b.status === 'pending').length;
    const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
    const bookingRevenue = bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.amountPaid, 0);
    const outstandingBalance = bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + Math.max(0, b.totalAmount - b.amountPaid), 0);
    const restaurantRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const newOrdersCount = orders.filter((o) => o.status === 'new').length;

    return {
      totalUnits,
      occupiedUnits,
      availableUnits: Math.max(0, totalUnits - occupiedUnits),
      arrivalsToday,
      departuresToday,
      pendingCount,
      cancelledCount,
      bookingRevenue,
      restaurantRevenue,
      totalRevenue: bookingRevenue + restaurantRevenue,
      outstandingBalance,
      newOrdersCount,
    };
  }, [rooms, bookings, orders, todayISO]);

  const occupancyChartData = useMemo(
    () =>
      rooms.map((r) => {
        const booked = bookings
          .filter((b) => b.roomId === r.id && b.status !== 'cancelled' && b.status !== 'checked_out')
          .reduce((s, b) => s + b.roomsCount, 0);
        return {
          name: r.category,
          Booked: booked,
          Available: Math.max(0, r.totalUnits - booked),
        };
      }),
    [rooms, bookings],
  );

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (
        q &&
        !b.reference.toLowerCase().includes(q) &&
        !b.guestName.toLowerCase().includes(q) &&
        !b.roomName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const hasAccess = isStaff || previewUnlocked;

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-[#081224] text-[#FCFBF8] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[#0F1F3D] border border-[#C5A25D]/30 p-8 sm:p-10 space-y-6">
          <JoprestepLogo variant="light" />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl">Hotel Management Admin Portal</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Protected administrative workspace for JOPRESTEP HOTELS LIMITED staff. Sign in with an
              authorized Google staff account (bootstrapped Super Admin:{' '}
              <span className="font-mono text-xs text-[#DFC388]">onyekachukwunjokuo.c@gmail.com</span>
              ) to sync directly with Firestore, or launch a local preview session to inspect all
              management tools.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="w-full py-3 bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679] text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Hotel Administrator (Google)</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewUnlocked(true)}
              className="w-full py-3 border border-white/25 text-[#FCFBF8] hover:border-[#DFC388] text-xs font-semibold"
            >
              Open Operations Workspace Preview
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-xs text-slate-400 hover:text-white pt-1"
            >
              ← Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newRoomName.trim().length < 2) return;
    const slug = newRoomName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const room: Room = {
      id: `room-${Date.now()}`,
      name: newRoomName.trim(),
      slug: slug || `room-${Date.now()}`,
      category: newRoomCategory,
      description: 'Added via Hotel Management Dashboard. Update full description as needed.',
      sizeSqm: 44,
      bedConfiguration: '1 King Bed',
      maxAdults: 2,
      maxChildren: 1,
      totalUnits: Number(newRoomUnits) || 2,
      nightlyRate: Number(newRoomRate) || 120000,
      weekendRateMultiplier: 1.15,
      extraGuestFee: 20000,
      amenities: ['High-Speed Wi-Fi', 'Climate Control', 'Smart TV'],
      images: [HOTEL_IMAGES.executiveBedroom],
      status: 'available',
      featured: false,
    };
    await saveRoom(room);
    setNewRoomName('');
  };

  const handleRecordWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const room = rooms.find((r) => r.id === walkInRoomId) || rooms[0];
    if (!room || !walkInName.trim()) return;
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await saveBooking({
      id: `bk-walkin-${Date.now()}`,
      reference: generateBookingReference(),
      guestName: walkInName.trim(),
      guestEmail: walkInEmail.trim() || 'walkin@joprestephotels.example',
      roomId: room.id,
      roomName: room.name,
      checkIn: todayISO,
      checkOut: tomorrow,
      nights: 1,
      adults: 2,
      children: 0,
      roomsCount: 1,
      subtotal: room.nightlyRate,
      taxesAndFees: Math.round(room.nightlyRate * 0.125),
      discountAmount: 0,
      totalAmount: Math.round(room.nightlyRate * 1.125),
      depositAmount: Math.round(room.nightlyRate * 1.125),
      amountPaid: Math.round(room.nightlyRate * 1.125),
      currency: settings.currency,
      paymentMethod: 'pay_at_hotel',
      paymentStatus: 'paid',
      status: 'checked_in',
      source: 'walk_in',
      createdAt: new Date().toISOString(),
    });
    setWalkInName('');
    setWalkInEmail('');
    setWalkInOpen(false);
    notify('Walk-in reservation checked in.');
  };

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newDishName.trim().length < 2) return;
    const item: MenuItem = {
      id: `menu-${Date.now()}`,
      name: newDishName.trim(),
      category: newDishCat,
      venue: newDishVenue,
      description: 'Added via Restaurant Manager.',
      price: Number(newDishPrice) || 15000,
      available: true,
      chefRecommended: false,
      dietaryTags: [],
      allergens: [],
      imageUrl: HOTEL_IMAGES.signatureDining,
    };
    await saveMenuItem(item);
    setNewDishName('');
  };

  const handleCreateQR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrLabel.trim()) return;
    const slug = `${qrVenue}-${qrTableOrRoom || qrLabel}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    await saveQRCode({
      id: `qr-${Date.now()}`,
      label: qrLabel.trim(),
      venue: qrVenue,
      tableOrRoom: qrTableOrRoom.trim(),
      slug: slug || `qr-${Date.now()}`,
      active: true,
      createdAt: new Date().toISOString(),
    });
    setQrLabel('');
  };

  const downloadQrPng = (qr: QRCodeConfig) => {
    const dataUrl = qrImages[qr.id];
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `joprestep-qr-${qr.slug}.png`;
    a.click();
  };

  const downloadFinanceCSV = () => {
    const headers = ['Reference', 'Guest', 'Room', 'CheckIn', 'CheckOut', 'TotalNGN', 'PaidNGN', 'PaymentStatus', 'BookingStatus'];
    const rows = bookings.map((b) => [
      b.reference,
      `"${b.guestName.replace(/"/g, '""')}"`,
      `"${b.roomName.replace(/"/g, '""')}"`,
      b.checkIn,
      b.checkOut,
      b.totalAmount,
      b.amountPaid,
      b.paymentStatus,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `joprestep-financial-report-${todayISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'rooms', label: 'Rooms & Inventory', icon: BedDouble },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'restaurant', label: 'Restaurant & QR', icon: Utensils },
    { id: 'cms', label: 'Content CMS', icon: FileEdit },
    { id: 'staff', label: 'Staff & Audit', icon: Shield },
    { id: 'finance', label: 'Financials', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#081224] flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-[260px] bg-[#081224] text-[#FCFBF8] shrink-0 flex flex-col justify-between no-print">
        <div className="p-5 space-y-6">
          <div className="pb-4 border-b border-white/10">
            <JoprestepLogo variant="light" compact />
            <p className="text-[11px] text-slate-400 mt-2">
              {isStaff ? `Role: ${staffRole?.replace('_', ' ')}` : 'Preview Mode (Local Session)'}
            </p>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#C5A25D] text-[#081224] font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'restaurant' && metrics.newOrdersCount > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-rose-600 text-white">
                      {metrics.newOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10 space-y-2 hidden lg:block">
          {!user && (
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="w-full py-2 px-3 bg-[#C5A25D] text-[#081224] text-xs font-semibold"
            >
              Sign In to Sync Cloud DB
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full py-2 px-3 border border-white/15 text-xs text-slate-300 hover:text-white inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Website</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#081224]/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <p className="text-xs text-slate-500">JOPRESTEP Management / {activeTab.toUpperCase()}</p>
            <h1 className="font-serif text-2xl text-[#081224] capitalize">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {isStaff && (
              <button
                type="button"
                onClick={() => void seedFirestoreCatalog()}
                className="px-3.5 py-2 border border-[#081224]/20 text-xs font-semibold hover:border-[#081224] inline-flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5 text-[#A68545]" />
                <span>Publish Catalog to Firestore</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3.5 py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold lg:hidden"
            >
              View Site
            </button>
          </div>
        </header>

        <main className="p-6 sm:p-8 max-w-[1400px] w-full space-y-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Bookings', value: String(bookings.length), sub: `${metrics.pendingCount} pending · ${metrics.cancelledCount} cancelled` },
                  { label: 'Occupied / Available', value: `${metrics.occupiedUnits} / ${metrics.availableUnits}`, sub: `${metrics.totalUnits} total rooms` },
                  { label: 'Arrivals / Departures', value: `${metrics.arrivalsToday} / ${metrics.departuresToday}`, sub: `Scheduled for ${todayISO}` },
                  { label: 'Collected Revenue', value: formatCurrency(metrics.totalRevenue, currency), sub: `Outstanding: ${formatCurrency(metrics.outstandingBalance, currency)}` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#081224]/10 p-5">
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className="font-mono text-2xl font-semibold text-[#081224] mt-2 tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-[#081224]/10 p-6">
                  <h2 className="font-serif text-xl text-[#081224] mb-4">
                    Room Inventory & Occupancy by Category
                  </h2>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={occupancyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="Booked" fill="#081224" />
                        <Bar dataKey="Available" fill="#C5A25D" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-[#081224]/10 p-6 space-y-4">
                  <h2 className="font-serif text-xl text-[#081224]">Recent Reservations</h2>
                  <div className="divide-y divide-[#081224]/8">
                    {bookings.slice(0, 5).map((b) => (
                      <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#081224] truncate">{b.guestName}</p>
                          <p className="text-slate-500 font-mono">{b.reference} · {b.roomName}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono font-semibold tabular-nums">
                            {formatCurrency(b.totalAmount, currency)}
                          </p>
                          <p className="text-[11px] uppercase text-slate-500">{b.status.replace('_', ' ')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ROOMS MANAGEMENT */}
          {activeTab === 'rooms' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddRoom}
                className="bg-white border border-[#081224]/10 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
              >
                <div className="lg:col-span-2">
                  <label htmlFor="adm-rm-name" className="block text-xs font-medium text-slate-700 mb-1">
                    New Room / Suite Name
                  </label>
                  <input
                    id="adm-rm-name"
                    type="text"
                    required
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="e.g. Diplomatic Corner Suite"
                    className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adm-rm-cat" className="block text-xs font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    id="adm-rm-cat"
                    value={newRoomCategory}
                    onChange={(e) => setNewRoomCategory(e.target.value as RoomCategory)}
                    className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                  >
                    <option>Standard</option>
                    <option>Deluxe</option>
                    <option>Executive</option>
                    <option>Suite</option>
                    <option>Presidential Suite</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="adm-rm-rate" className="block text-xs font-medium text-slate-700 mb-1">
                      Rate (₦)
                    </label>
                    <input
                      id="adm-rm-rate"
                      type="number"
                      value={newRoomRate}
                      onChange={(e) => setNewRoomRate(Number(e.target.value))}
                      className="w-full border border-[#081224]/15 px-2.5 py-2 text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-rm-units" className="block text-xs font-medium text-slate-700 mb-1">
                      Units
                    </label>
                    <input
                      id="adm-rm-units"
                      type="number"
                      min={1}
                      value={newRoomUnits}
                      onChange={(e) => setNewRoomUnits(Number(e.target.value))}
                      className="w-full border border-[#081224]/15 px-2.5 py-2 text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#081224] text-[#FCFBF8] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Room
                </button>
              </form>

              <div className="bg-white border border-[#081224]/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F6F1] border-b border-[#081224]/10 text-slate-600">
                    <tr>
                      <th className="py-3 px-4">Room Category</th>
                      <th className="py-3 px-4 text-right">Nightly Rate</th>
                      <th className="py-3 px-4 text-right">Units</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#081224]/8">
                    {rooms.map((room) => (
                      <tr key={room.id} className="hover:bg-[#FCFBF8]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#081224]">{room.name}</p>
                          <p className="text-slate-500">
                            {room.category} · {room.sizeSqm} m² · Max {room.maxAdults}A
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatCurrency(room.nightlyRate, currency)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{room.totalUnits}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Status for ${room.name}`}
                            value={room.status}
                            onChange={(e) =>
                              void saveRoom({ ...room, status: e.target.value as Room['status'] })
                            }
                            className="border border-[#081224]/15 px-2 py-1 text-xs bg-white"
                          >
                            <option value="available">Available</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() =>
                              void saveRoom({ ...room, nightlyRate: room.nightlyRate + 10000 })
                            }
                            className="px-2.5 py-1 border border-[#081224]/15 hover:border-[#081224]"
                          >
                            +₦10k
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteRoom(room.id)}
                            aria-label={`Delete ${room.name}`}
                            className="p-1.5 text-rose-700 hover:bg-rose-50 inline-flex"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. BOOKINGS MANAGEMENT */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search reference, guest, or room..."
                    className="bg-white border border-[#081224]/15 px-3.5 py-2 text-xs w-64"
                  />
                  <select
                    aria-label="Filter booking status"
                    value={bookingStatusFilter}
                    onChange={(e) =>
                      setBookingStatusFilter(e.target.value as 'all' | BookingStatus)
                    }
                    className="bg-white border border-[#081224]/15 px-3 py-2 text-xs"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="checked_in">Checked In</option>
                    <option value="checked_out">Checked Out</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setWalkInOpen((v) => !v)}
                  className="px-4 py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Record Walk-In Check-In
                </button>
              </div>

              {walkInOpen && (
                <form
                  onSubmit={handleRecordWalkIn}
                  className="bg-white border border-[#C5A25D]/40 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-medium mb-1">Guest Full Name *</label>
                    <input
                      type="text"
                      required
                      value={walkInName}
                      onChange={(e) => setWalkInName(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={walkInEmail}
                      onChange={(e) => setWalkInEmail(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Room</label>
                    <select
                      value={walkInRoomId}
                      onChange={(e) => setWalkInRoomId(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                  >
                    Check In Walk-In
                  </button>
                </form>
              )}

              <div className="bg-white border border-[#081224]/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F6F1] border-b border-[#081224]/10 text-slate-600">
                    <tr>
                      <th className="py-3 px-4">Reference & Guest</th>
                      <th className="py-3 px-4">Room & Dates</th>
                      <th className="py-3 px-4 text-right">Total / Paid</th>
                      <th className="py-3 px-4">Booking Status</th>
                      <th className="py-3 px-4 text-right">Payment Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#081224]/8">
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 px-4">
                          <p className="font-mono font-semibold text-[#081224]">{b.reference}</p>
                          <p className="text-slate-600">{b.guestName}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium">{b.roomName}</p>
                          <p className="font-mono text-slate-500">
                            {b.checkIn} → {b.checkOut}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          <p className="font-semibold">{formatCurrency(b.totalAmount, currency)}</p>
                          <p className="text-slate-500">
                            Paid: {formatCurrency(b.amountPaid, currency)} ({b.paymentStatus})
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Booking status for ${b.reference}`}
                            value={b.status}
                            onChange={(e) =>
                              void updateBooking(b.id, { status: e.target.value as BookingStatus })
                            }
                            className="border border-[#081224]/15 px-2 py-1 text-xs bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="checked_in">Checked In</option>
                            <option value="checked_out">Checked Out</option>
                            <option value="modification_requested">Modification Req.</option>
                            <option value="cancellation_requested">Cancellation Req.</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          {b.paymentStatus !== 'paid' && (
                            <button
                              type="button"
                              onClick={() =>
                                void updateBooking(b.id, {
                                  paymentStatus: 'paid',
                                  amountPaid: b.totalAmount,
                                  status: b.status === 'pending' ? 'confirmed' : b.status,
                                })
                              }
                              className="px-2.5 py-1 bg-emerald-700 text-white text-[11px] font-semibold"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-2.5 py-1 border border-[#081224]/20 text-[11px]"
                          >
                            Invoice
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. RESTAURANT, LIVE ORDERS & QR STUDIO */}
          {activeTab === 'restaurant' && (
            <div className="space-y-8">
              {/* Ordering Mode Switch */}
              <div className="bg-white border border-[#081224]/10 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-[#081224]">
                    Digital Menu Online Food Ordering
                  </p>
                  <p className="text-xs text-slate-500">
                    Switch off if you prefer QR menu browsing without cart/order submission.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void updateSettings({
                      ...settings,
                      enableOnlineFoodOrdering: !settings.enableOnlineFoodOrdering,
                    })
                  }
                  className={`px-4 py-2 text-xs font-semibold ${
                    settings.enableOnlineFoodOrdering
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-200 text-slate-800'
                  }`}
                >
                  {settings.enableOnlineFoodOrdering ? 'Online Ordering: ENABLED' : 'Online Ordering: BROWSE ONLY'}
                </button>
              </div>

              {/* Incoming Orders Kitchen Queue */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#081224] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#A68545]" />
                    <span>Kitchen & Bar Orders ({orders.length})</span>
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="bg-white border border-[#081224]/10 p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-[#081224]">{ord.orderNumber}</span>
                        <span className="uppercase font-semibold text-[#A68545]">{ord.status}</span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {ord.deliveryType.replace('_', ' ')} · <strong>{ord.locationLabel}</strong> ({ord.guestName})
                      </p>
                      <ul className="text-xs space-y-1 border-y border-[#081224]/8 py-2">
                        {ord.items.map((it) => (
                          <li key={it.menuItemId} className="flex justify-between">
                            <span>
                              {it.quantity}× {it.name}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatCurrency(it.price * it.quantity, currency)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>Total</span>
                        <span className="font-mono tabular-nums">{formatCurrency(ord.totalAmount, currency)}</span>
                      </div>
                      <select
                        aria-label={`Order status for ${ord.orderNumber}`}
                        value={ord.status}
                        onChange={(e) => void updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                        className="w-full border border-[#081224]/15 px-2.5 py-1.5 text-xs bg-[#F8F6F1]"
                      >
                        <option value="new">New</option>
                        <option value="accepted">Accepted</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  ))}
                </div>
              </section>

              {/* QR CODE GENERATOR STUDIO */}
              <section className="bg-white border border-[#081224]/10 p-6 space-y-6">
                <div>
                  <h2 className="font-serif text-2xl text-[#081224] flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-[#A68545]" />
                    <span>Permanent QR Code Studio</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Every QR code links to a stable digital menu URL. Updating menu prices or dishes
                    never requires reprinting table QR codes.
                  </p>
                </div>

                <form onSubmit={handleCreateQR} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium mb-1">QR Label *</label>
                    <input
                      type="text"
                      required
                      value={qrLabel}
                      onChange={(e) => setQrLabel(e.target.value)}
                      placeholder="e.g. Poolside Cabana 02"
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Venue Type</label>
                    <select
                      value={qrVenue}
                      onChange={(e) => setQrVenue(e.target.value as QRCodeConfig['venue'])}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    >
                      <option value="restaurant">Restaurant</option>
                      <option value="bar">Bar</option>
                      <option value="table">Table Specific</option>
                      <option value="room_service">In-Room Service</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Table / Room Label</label>
                    <input
                      type="text"
                      value={qrTableOrRoom}
                      onChange={(e) => setQrTableOrRoom(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                  >
                    Generate QR Code
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {qrCodes.map((qr) => (
                    <div key={qr.id} className="border border-[#081224]/12 p-4 flex flex-col justify-between gap-3 bg-[#FCFBF8]">
                      <div className="text-center">
                        <p className="font-serif text-lg text-[#081224]">{qr.label}</p>
                        <p className="text-[11px] text-slate-500">
                          {qr.venue} · {qr.tableOrRoom}
                        </p>
                        {qrImages[qr.id] && (
                          <img
                            src={qrImages[qr.id]}
                            alt={`QR code for ${qr.label}`}
                            className="w-36 h-36 mx-auto my-3 border border-[#081224]/10"
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => downloadQrPng(qr)}
                            className="py-1.5 bg-[#081224] text-[#FCFBF8] text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                          >
                            <Download className="w-3 h-3" /> PNG
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="py-1.5 border border-[#081224]/20 text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Print/PDF
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <button
                            type="button"
                            onClick={() => void saveQRCode({ ...qr, active: !qr.active })}
                            className={qr.active ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}
                          >
                            {qr.active ? 'Active (Pause)' : 'Paused (Activate)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('menu', { qrSlug: qr.slug })}
                            className="underline text-[#081224]"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteQRCode(qr.id)}
                            aria-label={`Delete QR ${qr.label}`}
                            className="text-rose-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Menu Item Management */}
              <section className="bg-white border border-[#081224]/10 p-6 space-y-5">
                <h2 className="font-serif text-2xl text-[#081224]">Menu Items ({menuItems.length})</h2>
                <form onSubmit={handleAddMenuItem} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">Dish / Drink Name *</label>
                    <input
                      type="text"
                      required
                      value={newDishName}
                      onChange={(e) => setNewDishName(e.target.value)}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Category</label>
                    <select
                      value={newDishCat}
                      onChange={(e) => setNewDishCat(e.target.value as MenuCategory)}
                      className="w-full border border-[#081224]/15 px-2.5 py-2 text-xs"
                    >
                      <option>Starters</option>
                      <option>Nigerian Classics</option>
                      <option>Grill & Seafood</option>
                      <option>Mains</option>
                      <option>Desserts</option>
                      <option>Signature Cocktails</option>
                      <option>Wines & Champagne</option>
                      <option>Non-Alcoholic</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium mb-1">Venue</label>
                      <select
                        value={newDishVenue}
                        onChange={(e) => setNewDishVenue(e.target.value as 'restaurant' | 'bar' | 'both')}
                        className="w-full border border-[#081224]/15 px-2 py-2 text-xs"
                      >
                        <option value="restaurant">Dining</option>
                        <option value="bar">Bar</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Price (₦)</label>
                      <input
                        type="number"
                        value={newDishPrice}
                        onChange={(e) => setNewDishPrice(Number(e.target.value))}
                        className="w-full border border-[#081224]/15 px-2 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                  >
                    Add Item
                  </button>
                </form>

                <div className="divide-y divide-[#081224]/8 text-xs">
                  {menuItems.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#081224]">{item.name}</p>
                        <p className="text-slate-500">
                          {item.category} · {item.venue}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold tabular-nums">
                          {formatCurrency(item.price, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => void saveMenuItem({ ...item, available: !item.available })}
                          className={`px-2.5 py-1 text-[11px] font-semibold ${
                            item.available ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold Out'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteMenuItem(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {tableReservations.length > 0 && (
                  <div className="pt-4 border-t border-[#081224]/10">
                    <h3 className="font-serif text-lg mb-2">Recent Table Reservations ({tableReservations.length})</h3>
                    {tableReservations.map((tr) => (
                      <p key={tr.id} className="text-xs text-slate-600 py-1">
                        {tr.guestName} · {tr.date} {tr.time} · {tr.guests} guests ({tr.seatingArea})
                      </p>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* 5. CONTENT CMS */}
          {activeTab === 'cms' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#081224]/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#081224]">Homepage, About & Contact CMS</h2>
                  <button
                    type="button"
                    onClick={() => void updateCMSContent(cmsDraft)}
                    className="px-5 py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                  >
                    Publish Content Changes
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={cmsDraft.heroHeadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Hero Supporting Text</label>
                    <input
                      type="text"
                      value={cmsDraft.heroSubheadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Confirmed Physical Address</label>
                    <input
                      type="text"
                      value={cmsDraft.contact.address}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          contact: { ...cmsDraft.contact, address: e.target.value, mapIsPlaceholder: false },
                        })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Phone & WhatsApp Number</label>
                    <input
                      type="text"
                      value={cmsDraft.contact.phone}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          contact: { ...cmsDraft.contact, phone: e.target.value },
                        })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Reservations Email</label>
                    <input
                      type="email"
                      value={cmsDraft.contact.reservationsEmail}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          contact: { ...cmsDraft.contact, reservationsEmail: e.target.value },
                        })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-medium mb-1">Map Latitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={cmsDraft.contact.mapLat}
                        onChange={(e) =>
                          setCmsDraft({
                            ...cmsDraft,
                            contact: { ...cmsDraft.contact, mapLat: Number(e.target.value), mapIsPlaceholder: false },
                          })
                        }
                        className="w-full border border-[#081224]/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Map Longitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={cmsDraft.contact.mapLng}
                        onChange={(e) =>
                          setCmsDraft({
                            ...cmsDraft,
                            contact: { ...cmsDraft.contact, mapLng: Number(e.target.value), mapIsPlaceholder: false },
                          })
                        }
                        className="w-full border border-[#081224]/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-medium mb-1">About Us Story</label>
                    <textarea
                      rows={3}
                      value={cmsDraft.aboutStory}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, aboutStory: e.target.value })}
                      className="w-full border border-[#081224]/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Confirmed Facilities & Offers & Reviews Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#081224]/10 p-6 space-y-3">
                  <h3 className="font-serif text-xl text-[#081224]">Confirmed Hotel Facilities</h3>
                  {facilities.map((fac) => (
                    <div key={fac.id} className="flex items-center justify-between text-xs py-2 border-b border-[#081224]/8">
                      <span>{fac.name}</span>
                      <button
                        type="button"
                        onClick={() => void saveFacility({ ...fac, confirmed: !fac.confirmed })}
                        className={`px-2.5 py-1 font-semibold ${
                          fac.confirmed ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {fac.confirmed ? 'Visible on Site' : 'Hidden'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-[#081224]/10 p-6 space-y-3">
                  <h3 className="font-serif text-xl text-[#081224]">Offers & Guest Reviews</h3>
                  {offers.map((of) => (
                    <div key={of.id} className="flex items-center justify-between text-xs py-2 border-b border-[#081224]/8">
                      <span>
                        {of.title} (<span className="font-mono">{of.promoCode}</span>)
                      </span>
                      <button
                        type="button"
                        onClick={() => void saveOffer({ ...of, active: !of.active })}
                        className="px-2.5 py-1 border border-[#081224]/15"
                      >
                        {of.active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  ))}
                  {reviews.map((rev) => (
                    <div key={rev.id} className="flex items-center justify-between text-xs py-2 border-b border-[#081224]/8">
                      <span className="truncate pr-3">
                        {rev.guestName} ({rev.rating}★)
                      </span>
                      <button
                        type="button"
                        onClick={() => void approveReview(rev.id, !rev.approved)}
                        className="px-2.5 py-1 border border-[#081224]/15 shrink-0"
                      >
                        {rev.approved ? 'Published' : 'Approve'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. STAFF RBAC & AUDIT LOGS */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newStaffName.trim() || !newStaffEmail.trim()) return;
                  await saveStaffAccount({
                    id: `staff-${Date.now()}`,
                    name: newStaffName.trim(),
                    email: newStaffEmail.trim(),
                    role: newStaffRole,
                    active: true,
                    createdAt: new Date().toISOString(),
                  });
                  setNewStaffName('');
                  setNewStaffEmail('');
                }}
                className="bg-white border border-[#081224]/10 p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-medium mb-1">Staff Name *</label>
                  <input
                    type="text"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Google Staff Email *</label>
                  <input
                    type="email"
                    required
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">RBAC Role</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                    className="w-full border border-[#081224]/15 px-3 py-2 text-xs"
                  >
                    <option value="super_admin">Super Administrator</option>
                    <option value="hotel_manager">Hotel Manager</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="accountant">Accountant</option>
                    <option value="restaurant_manager">Restaurant Manager</option>
                    <option value="restaurant_staff">Restaurant Staff</option>
                    <option value="content_editor">Content Editor</option>
                  </select>
                </div>
                <button type="submit" className="py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold">
                  Assign Staff Role
                </button>
              </form>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#081224]/10 p-6 space-y-3">
                  <h2 className="font-serif text-xl text-[#081224] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#A68545]" /> Active Staff Directory
                  </h2>
                  {staffAccounts.map((st) => (
                    <div key={st.id} className="flex items-center justify-between text-xs py-2.5 border-b border-[#081224]/8">
                      <div>
                        <p className="font-semibold text-[#081224]">{st.name}</p>
                        <p className="font-mono text-slate-500">{st.email}</p>
                      </div>
                      <span className="font-mono uppercase text-[#A68545]">{st.role.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-[#081224]/10 p-6 space-y-3">
                  <h2 className="font-serif text-xl text-[#081224]">Administrative Audit Log</h2>
                  {auditLogs.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Administrative actions (room updates, booking status changes, CMS saves) appear
                      here in chronological order.
                    </p>
                  ) : (
                    auditLogs.slice(0, 12).map((log) => (
                      <div key={log.id} className="text-xs py-2 border-b border-[#081224]/8">
                        <p className="font-semibold text-[#081224]">
                          {log.action} · <span className="font-normal text-slate-600">{log.summary}</span>
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {log.actorEmail} · {log.createdAt.slice(0, 19).replace('T', ' ')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 7. FINANCIALS & PAYMENT SETTINGS */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#081224]/10 p-5">
                  <p className="text-xs text-slate-500">Room Booking Revenue</p>
                  <p className="font-mono text-2xl font-semibold mt-1 tabular-nums">
                    {formatCurrency(metrics.bookingRevenue, currency)}
                  </p>
                </div>
                <div className="bg-white border border-[#081224]/10 p-5">
                  <p className="text-xs text-slate-500">Restaurant & Bar Revenue</p>
                  <p className="font-mono text-2xl font-semibold mt-1 tabular-nums">
                    {formatCurrency(metrics.restaurantRevenue, currency)}
                  </p>
                </div>
                <div className="bg-white border border-[#081224]/10 p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Outstanding Balances</p>
                    <p className="font-mono text-2xl font-semibold mt-1 tabular-nums text-amber-800">
                      {formatCurrency(metrics.outstandingBalance, currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={downloadFinanceCSV}
                    className="px-3.5 py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                </div>
              </div>

              <div className="bg-white border border-[#081224]/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#081224]">
                    Currency, Tax, Deposit & Gateway Settings
                  </h2>
                  <button
                    type="button"
                    onClick={() => void updateSettings(settingsDraft)}
                    className="px-5 py-2 bg-[#081224] text-[#FCFBF8] text-xs font-semibold"
                  >
                    Save Financial Settings
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block font-medium mb-1">Default Currency</label>
                    <select
                      value={settingsDraft.currency}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, currency: e.target.value as CurrencyCode })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2"
                    >
                      <option value="NGN">Nigerian Naira (₦ NGN)</option>
                      <option value="USD">US Dollar ($ USD)</option>
                      <option value="GBP">British Pound (£ GBP)</option>
                      <option value="EUR">Euro (€ EUR)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium mb-1">VAT (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={settingsDraft.vatPercent}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, vatPercent: Number(e.target.value) })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Service Charge (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={settingsDraft.serviceChargePercent}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          serviceChargePercent: Number(e.target.value),
                        })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Deposit Required (%)</label>
                    <input
                      type="number"
                      value={settingsDraft.depositPercent}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, depositPercent: Number(e.target.value) })
                      }
                      className="w-full border border-[#081224]/15 px-3 py-2 font-mono"
                    />
                  </div>
                </div>

                <div className="p-4 bg-[#F8F6F1] border border-[#081224]/10 text-xs space-y-1.5">
                  <p className="font-semibold text-[#081224]">Server Payment Gateway Readiness</p>
                  <p>
                    Paystack:{' '}
                    <strong>
                      {gateways.paystackConfigured
                        ? 'Configured (PAYSTACK_SECRET_KEY active)'
                        : 'Pending — Add PAYSTACK_SECRET_KEY & PAYSTACK_WEBHOOK_SECRET in server env'}
                    </strong>
                  </p>
                  <p>
                    Flutterwave:{' '}
                    <strong>
                      {gateways.flutterwaveConfigured
                        ? 'Configured (FLUTTERWAVE_SECRET_KEY active)'
                        : 'Pending — Add FLUTTERWAVE_SECRET_KEY & FLUTTERWAVE_WEBHOOK_HASH in server env'}
                    </strong>
                  </p>
                  <p>
                    Transactional Email:{' '}
                    <strong>
                      {gateways.emailConfigured
                        ? 'SMTP Active'
                        : 'Pending — Configure SMTP_HOST, SMTP_USER, SMTP_PASS in server env'}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
