import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  DEFAULT_CMS_CONTENT,
  DEFAULT_SETTINGS,
  SAMPLE_BOOKINGS,
  SAMPLE_EVENT_SPACES,
  SAMPLE_FACILITIES,
  SAMPLE_GALLERY,
  SAMPLE_MENU_ITEMS,
  SAMPLE_OFFERS,
  SAMPLE_ORDERS,
  SAMPLE_QR_CODES,
  SAMPLE_REVIEWS,
  SAMPLE_ROOMS,
  SAMPLE_STAFF,
} from '../data/seedData';
import type {
  AuditLog,
  Booking,
  BookingSearchCriteria,
  ConciergeRequest,
  CurrencyCode,
  EventInquiry,
  EventSpace,
  Facility,
  GalleryItem,
  GuestReview,
  HotelCMSContent,
  HotelSettings,
  MenuItem,
  OrderStatus,
  PageRoute,
  PaymentGatewayStatus,
  QRCodeConfig,
  RestaurantOrder,
  Room,
  SpecialOffer,
  StaffAccount,
  StaffRole,
  TableReservation,
  UserProfile,
} from '../types/hotel';
import { getDefaultDates, sanitizeText } from '../utils/bookingEngine';

interface HotelContextValue {
  // Navigation & Search
  currentPage: PageRoute;
  navigate: (page: PageRoute, params?: { roomSlug?: string; qrSlug?: string }) => void;
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;
  activeQrSlug: string | null;
  searchCriteria: BookingSearchCriteria;
  setSearchCriteria: React.Dispatch<React.SetStateAction<BookingSearchCriteria>>;

  // Auth & RBAC
  authReady: boolean;
  user: User | null;
  userProfile: UserProfile | null;
  staffRole: StaffRole | null;
  isStaff: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Core Data Collections
  rooms: Room[];
  bookings: Booking[];
  menuItems: MenuItem[];
  orders: RestaurantOrder[];
  tableReservations: TableReservation[];
  qrCodes: QRCodeConfig[];
  offers: SpecialOffer[];
  facilities: Facility[];
  gallery: GalleryItem[];
  eventSpaces: EventSpace[];
  eventInquiries: EventInquiry[];
  reviews: GuestReview[];
  conciergeRequests: ConciergeRequest[];
  staffAccounts: StaffAccount[];
  auditLogs: AuditLog[];
  cmsContent: HotelCMSContent;
  settings: HotelSettings;
  gateways: PaymentGatewayStatus;

  // Currency helper
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;

  // Actions
  saveBooking: (booking: Booking) => Promise<void>;
  updateBooking: (id: string, patch: Partial<Booking>) => Promise<void>;
  saveRoom: (room: Room) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  saveMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  placeRestaurantOrder: (order: RestaurantOrder) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  createTableReservation: (res: TableReservation) => Promise<void>;
  saveQRCode: (qr: QRCodeConfig) => Promise<void>;
  deleteQRCode: (id: string) => Promise<void>;
  saveOffer: (offer: SpecialOffer) => Promise<void>;
  deleteOffer: (id: string) => Promise<void>;
  saveFacility: (facility: Facility) => Promise<void>;
  submitEventInquiry: (inquiry: EventInquiry) => Promise<void>;
  submitConciergeRequest: (req: ConciergeRequest) => Promise<void>;
  submitReview: (review: GuestReview) => Promise<void>;
  approveReview: (id: string, approved: boolean) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
  updateCMSContent: (next: HotelCMSContent) => Promise<void>;
  updateSettings: (next: HotelSettings) => Promise<void>;
  saveStaffAccount: (staff: StaffAccount) => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  toggleFavouriteRoom: (roomId: string) => Promise<void>;
  seedFirestoreCatalog: () => Promise<number>;
  lastNotification: string | null;
  notify: (msg: string) => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

function parseInitialRoute(): { page: PageRoute; qrSlug: string | null } {
  if (typeof window === 'undefined') return { page: 'home', qrSlug: null };
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const qrSlug = params.get('qr');
  const viewParam = params.get('view') as PageRoute | null;

  const validPages: PageRoute[] = [
    'home', 'about', 'rooms', 'dining', 'menu', 'experiences',
    'gallery', 'offers', 'events', 'contact', 'booking', 'portal',
    'admin', 'privacy', 'terms',
  ];

  if (qrSlug) return { page: 'menu', qrSlug };
  if (viewParam && validPages.includes(viewParam)) return { page: viewParam, qrSlug: null };
  if (validPages.includes(path as PageRoute)) return { page: path as PageRoute, qrSlug: null };
  return { page: 'home', qrSlug: null };
}

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => parseInitialRoute(), []);
  const defaultDates = useMemo(() => getDefaultDates(), []);

  const [currentPage, setCurrentPage] = useState<PageRoute>(initial.page);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeQrSlug, setActiveQrSlug] = useState<string | null>(initial.qrSlug);
  const [searchCriteria, setSearchCriteria] = useState<BookingSearchCriteria>({
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    adults: 2,
    children: 0,
    roomsCount: 1,
    roomCategory: 'All',
  });

  // Auth & Role state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);

  // Domain Data state (initialized with clearly-labeled editable sample data; overlaid by Firestore)
  const [rooms, setRooms] = useState<Room[]>(SAMPLE_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>(SAMPLE_BOOKINGS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SAMPLE_MENU_ITEMS);
  const [orders, setOrders] = useState<RestaurantOrder[]>(SAMPLE_ORDERS);
  const [tableReservations, setTableReservations] = useState<TableReservation[]>([]);
  const [qrCodes, setQrCodes] = useState<QRCodeConfig[]>(SAMPLE_QR_CODES);
  const [offers, setOffers] = useState<SpecialOffer[]>(SAMPLE_OFFERS);
  const [facilities, setFacilities] = useState<Facility[]>(SAMPLE_FACILITIES);
  const [gallery, setGallery] = useState<GalleryItem[]>(SAMPLE_GALLERY);
  const [eventInquiries, setEventInquiries] = useState<EventInquiry[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>(SAMPLE_REVIEWS);
  const [conciergeRequests, setConciergeRequests] = useState<ConciergeRequest[]>([]);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(SAMPLE_STAFF);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [cmsContent, setCmsContent] = useState<HotelCMSContent>(DEFAULT_CMS_CONTENT);
  const [settings, setSettings] = useState<HotelSettings>(DEFAULT_SETTINGS);
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_SETTINGS.currency);
  const [gateways, setGateways] = useState<PaymentGatewayStatus>({
    paystackConfigured: false,
    flutterwaveConfigured: false,
    emailConfigured: false,
  });
  const [lastNotification, setLastNotification] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setLastNotification(msg);
    window.setTimeout(() => {
      setLastNotification((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  const navigate = useCallback(
    (page: PageRoute, params?: { roomSlug?: string; qrSlug?: string }) => {
      setCurrentPage(page);
      if (params?.qrSlug) setActiveQrSlug(params.qrSlug);
      else if (page !== 'menu') setActiveQrSlug(null);

      if (typeof window !== 'undefined') {
        const nextUrl =
          page === 'home'
            ? '/'
            : params?.qrSlug
            ? `/menu?qr=${encodeURIComponent(params.qrSlug)}`
            : `/${page}`;
        try {
          window.history.pushState({ page }, '', nextUrl);
        } catch {
          // Ignore sandboxed history errors
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseInitialRoute();
      setCurrentPage(parsed.page);
      setActiveQrSlug(parsed.qrSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Fetch server gateway readiness once
  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.gateways) setGateways(data.gateways);
      })
      .catch(() => {
        // Keep honest unconfigured defaults
      });
  }, []);

  // Load public catalog collections once from Firestore (bounded with limit)
  useEffect(() => {
    let active = true;
    async function loadPublicCatalog() {
      try {
        const [roomsSnap, menuSnap, offersSnap, facSnap, galSnap, qrSnap, revSnap, cmsSnap] =
          await Promise.all([
            getDocs(query(collection(db, 'rooms'), limit(50))),
            getDocs(query(collection(db, 'menuItems'), limit(100))),
            getDocs(query(collection(db, 'offers'), limit(30))),
            getDocs(query(collection(db, 'facilities'), limit(30))),
            getDocs(query(collection(db, 'gallery'), limit(50))),
            getDocs(query(collection(db, 'qrCodes'), limit(50))),
            getDocs(query(collection(db, 'guestReviews'), where('approved', '==', true), limit(30))),
            getDocs(query(collection(db, 'siteContent'), limit(20))),
          ]);

        if (!active) return;
        if (!roomsSnap.empty) {
          setRooms(roomsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Room, 'id'>) })));
        }
        if (!menuSnap.empty) {
          setMenuItems(menuSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuItem, 'id'>) })));
        }
        if (!offersSnap.empty) {
          setOffers(offersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SpecialOffer, 'id'>) })));
        }
        if (!facSnap.empty) {
          setFacilities(facSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Facility, 'id'>) })));
        }
        if (!galSnap.empty) {
          setGallery(galSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
        }
        if (!qrSnap.empty) {
          setQrCodes(qrSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QRCodeConfig, 'id'>) })));
        }
        if (!revSnap.empty) {
          setReviews(revSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GuestReview, 'id'>) })));
        }
        cmsSnap.docs.forEach((docSnap) => {
          const payload = docSnap.data() as { section?: string; data?: Record<string, unknown> };
          if (payload.section === 'cms' && payload.data) {
            setCmsContent((prev) => ({ ...prev, ...(payload.data as Partial<HotelCMSContent>) }));
          }
          if (payload.section === 'settings' && payload.data) {
            setSettings((prev) => ({ ...prev, ...(payload.data as Partial<HotelSettings>) }));
          }
        });
      } catch {
        // Offline or empty initial database falls back gracefully to clearly-labeled editable sample catalog
      }
    }
    void loadPublicCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth Readiness Gate + RBAC & Private Profile Sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setUserProfile(null);
        setStaffRole(null);
        setAuthReady(true);
        return;
      }

      // Determine RBAC role
      let detectedRole: StaffRole | null = null;
      if (
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
        firebaseUser.emailVerified
      ) {
        detectedRole = 'super_admin';
      } else {
        try {
          const staffDoc = await getDoc(doc(db, 'staff', firebaseUser.uid));
          if (staffDoc.exists()) {
            const staffData = staffDoc.data() as StaffAccount;
            if (staffData.active) detectedRole = staffData.role;
          }
        } catch {
          // Regular guest without staff document
        }
      }
      setStaffRole(detectedRole);

      // Load or bootstrap user profile
      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: sanitizeText(firebaseUser.displayName || 'Valued Guest', 120),
            email: firebaseUser.email || '',
            phone: '',
            preferences: '',
            favouriteRoomIds: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await setDoc(userRef, newProfile);
          setUserProfile(newProfile);
        }
      } catch {
        setUserProfile({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || 'Valued Guest',
          email: firebaseUser.email || '',
          phone: '',
          preferences: '',
          favouriteRoomIds: [],
        });
      }

      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isStaff = Boolean(staffRole);

  // Scoped private data sync (Bookings, Orders, Inquiries, Audit Logs)
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function loadScopedPrivateData() {
      try {
        if (isStaff) {
          const [bkSnap, ordSnap, tblSnap, evtSnap, concSnap, staffSnap, logSnap] = await Promise.all([
            getDocs(query(collection(db, 'bookings'), limit(100))),
            getDocs(query(collection(db, 'restaurantOrders'), limit(100))),
            getDocs(query(collection(db, 'tableReservations'), limit(50))),
            getDocs(query(collection(db, 'eventInquiries'), limit(50))),
            getDocs(query(collection(db, 'conciergeRequests'), limit(50))),
            getDocs(query(collection(db, 'staff'), limit(50))),
            getDocs(query(collection(db, 'auditLogs'), limit(50))),
          ]);
          if (!active) return;
          if (!bkSnap.empty) {
            setBookings(bkSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) })));
          }
          if (!ordSnap.empty) {
            setOrders(ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RestaurantOrder, 'id'>) })));
          }
          setTableReservations(
            tblSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TableReservation, 'id'>) })),
          );
          setEventInquiries(
            evtSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventInquiry, 'id'>) })),
          );
          setConciergeRequests(
            concSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConciergeRequest, 'id'>) })),
          );
          if (!staffSnap.empty) {
            setStaffAccounts(staffSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffAccount, 'id'>) })));
          }
          setAuditLogs(logSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) })));
        } else if (user) {
          const [myBookings, myOrders] = await Promise.all([
            getDocs(query(collection(db, 'bookings'), where('guestUid', '==', user.uid), limit(50))),
            getDocs(query(collection(db, 'restaurantOrders'), where('guestUid', '==', user.uid), limit(50))),
          ]);
          if (!active) return;
          if (!myBookings.empty) {
            const fetched = myBookings.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }));
            setBookings((prev) => {
              const ids = new Set(fetched.map((b) => b.id));
              return [...fetched, ...prev.filter((b) => !ids.has(b.id))];
            });
          }
          if (!myOrders.empty) {
            setOrders(myOrders.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RestaurantOrder, 'id'>) })));
          }
        }
      } catch {
        // Keep local state resilient if Firestore rules restrict specific staff sub-role
      }
    }

    void loadScopedPrivateData();
    return () => {
      active = false;
    };
  }, [authReady, user, isStaff]);

  // Real-time restaurant orders feed ONLY when staff is actively viewing Admin Dashboard
  useEffect(() => {
    if (!authReady || !user || !isStaff || currentPage !== 'admin') return;
    const q = query(collection(db, 'restaurantOrders'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RestaurantOrder, 'id'>) })));
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'restaurantOrders');
      },
    );
    return unsub;
  }, [authReady, user, isStaff, currentPage]);

  const recordAudit = useCallback(
    async (action: string, targetCollection: string, targetId: string, summary: string) => {
      const logEntry: AuditLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorUid: user?.uid || 'preview-admin',
        actorEmail: user?.email || 'admin-preview@joprestephotels.example',
        action: sanitizeText(action, 160),
        targetCollection: sanitizeText(targetCollection, 80),
        targetId: sanitizeText(targetId, 128),
        summary: sanitizeText(summary, 500),
        createdAt: new Date().toISOString(),
      };
      setAuditLogs((prev) => [logEntry, ...prev].slice(0, 100));
      if (user && isStaff) {
        try {
          const { id, ...payload } = logEntry;
          await setDoc(doc(db, 'auditLogs', id), payload);
        } catch {
          // Non-blocking audit persistence
        }
      }
    },
    [user, isStaff],
  );

  const loginWithGoogle = useCallback(async () => {
    await signInWithGoogle();
    notify('Signed in successfully.');
  }, [notify]);

  const logout = useCallback(async () => {
    await signOutUser();
    notify('Signed out of your account.');
  }, [notify]);

  const saveBooking = useCallback(
    async (booking: Booking) => {
      setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      try {
        const { id, ...payload } = booking;
        // Guest writes must adhere to initial payment/status invariants
        await setDoc(doc(db, 'bookings', id), {
          ...payload,
          guestUid: user?.uid || payload.guestUid || '',
        });
      } catch {
        // Server booking ledger + session state still preserve the reservation even if unauthenticated guest write is restricted
      }
    },
    [user],
  );

  const updateBooking = useCallback(
    async (id: string, patch: Partial<Booking>) => {
      const existing = bookings.find((b) => b.id === id);
      const updatedBooking: Booking | null = existing
        ? { ...existing, ...patch, updatedAt: new Date().toISOString() }
        : null;
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b,
        ),
      );
      if (user && updatedBooking) {
        try {
          const { id: docId, ...payload } = updatedBooking;
          await setDoc(doc(db, 'bookings', docId), payload, { merge: true });
          await recordAudit('UPDATE_BOOKING', 'bookings', id, `Updated booking ${updatedBooking.reference}`);
        } catch (err) {
          if (isStaff) handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
        }
      }
    },
    [bookings, user, isStaff, recordAudit],
  );

  const saveRoom = useCallback(
    async (room: Room) => {
      const next = { ...room, updatedAt: new Date().toISOString() };
      setRooms((prev) => {
        const exists = prev.some((r) => r.id === next.id);
        return exists ? prev.map((r) => (r.id === next.id ? next : r)) : [next, ...prev];
      });
      if (user && isStaff) {
        try {
          const { id, ...payload } = next;
          await setDoc(doc(db, 'rooms', id), payload);
          await recordAudit('SAVE_ROOM', 'rooms', id, `Saved room ${next.name}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `rooms/${next.id}`);
        }
      }
      notify(`Saved room "${next.name}".`);
    },
    [user, isStaff, recordAudit, notify],
  );

  const deleteRoom = useCallback(
    async (id: string) => {
      setRooms((prev) => prev.filter((r) => r.id !== id));
      if (user && isStaff) {
        try {
          await deleteDoc(doc(db, 'rooms', id));
          await recordAudit('DELETE_ROOM', 'rooms', id, `Deleted room ${id}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `rooms/${id}`);
        }
      }
      notify('Room removed from catalog.');
    },
    [user, isStaff, recordAudit, notify],
  );

  const saveMenuItem = useCallback(
    async (item: MenuItem) => {
      const next = { ...item, updatedAt: new Date().toISOString() };
      setMenuItems((prev) => {
        const exists = prev.some((m) => m.id === next.id);
        return exists ? prev.map((m) => (m.id === next.id ? next : m)) : [next, ...prev];
      });
      if (user && isStaff) {
        try {
          const { id, ...payload } = next;
          await setDoc(doc(db, 'menuItems', id), payload);
          await recordAudit('SAVE_MENU_ITEM', 'menuItems', id, `Saved menu item ${next.name}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `menuItems/${next.id}`);
        }
      }
      notify(`Saved menu item "${next.name}".`);
    },
    [user, isStaff, recordAudit, notify],
  );

  const deleteMenuItem = useCallback(
    async (id: string) => {
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      if (user && isStaff) {
        try {
          await deleteDoc(doc(db, 'menuItems', id));
          await recordAudit('DELETE_MENU_ITEM', 'menuItems', id, `Removed menu item ${id}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `menuItems/${id}`);
        }
      }
      notify('Menu item removed.');
    },
    [user, isStaff, recordAudit, notify],
  );

  const placeRestaurantOrder = useCallback(
    async (order: RestaurantOrder) => {
      const next = { ...order, guestUid: user?.uid || '' };
      setOrders((prev) => [next, ...prev]);
      try {
        const { id, ...payload } = next;
        await setDoc(doc(db, 'restaurantOrders', id), payload);
      } catch {
        // Keep session order state active
      }
      notify(`Order ${order.orderNumber} sent to the kitchen.`);
    },
    [user, notify],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o,
        ),
      );
      if (user && isStaff) {
        try {
          await updateDoc(doc(db, 'restaurantOrders', orderId), {
            status,
            updatedAt: new Date().toISOString(),
          });
          await recordAudit('UPDATE_ORDER_STATUS', 'restaurantOrders', orderId, `Status -> ${status}`);
        } catch {
          // Handled for demo orders not yet persisted in Firestore
        }
      }
    },
    [user, isStaff, recordAudit],
  );

  const createTableReservation = useCallback(
    async (res: TableReservation) => {
      const next = { ...res, guestUid: user?.uid || '' };
      setTableReservations((prev) => [next, ...prev]);
      try {
        const { id, ...payload } = next;
        await setDoc(doc(db, 'tableReservations', id), payload);
      } catch {
        // Keep local confirmation
      }
      notify('Table reservation request received.');
    },
    [user, notify],
  );

  const saveQRCode = useCallback(
    async (qr: QRCodeConfig) => {
      setQrCodes((prev) => {
        const exists = prev.some((q) => q.id === qr.id);
        return exists ? prev.map((q) => (q.id === qr.id ? qr : q)) : [qr, ...prev];
      });
      if (user && isStaff) {
        try {
          const { id, ...payload } = qr;
          await setDoc(doc(db, 'qrCodes', id), payload);
          await recordAudit('SAVE_QR_CODE', 'qrCodes', id, `Configured QR "${qr.label}"`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `qrCodes/${qr.id}`);
        }
      }
      notify(`QR Code "${qr.label}" saved.`);
    },
    [user, isStaff, recordAudit, notify],
  );

  const deleteQRCode = useCallback(
    async (id: string) => {
      setQrCodes((prev) => prev.filter((q) => q.id !== id));
      if (user && isStaff) {
        try {
          await deleteDoc(doc(db, 'qrCodes', id));
        } catch {
          // Ignore if demo-only
        }
      }
    },
    [user, isStaff],
  );

  const saveOffer = useCallback(
    async (offer: SpecialOffer) => {
      setOffers((prev) => {
        const exists = prev.some((o) => o.id === offer.id);
        return exists ? prev.map((o) => (o.id === offer.id ? offer : o)) : [offer, ...prev];
      });
      if (user && isStaff) {
        try {
          const { id, ...payload } = offer;
          await setDoc(doc(db, 'offers', id), payload);
          await recordAudit('SAVE_OFFER', 'offers', id, `Updated offer ${offer.title}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `offers/${offer.id}`);
        }
      }
      notify(`Offer "${offer.title}" saved.`);
    },
    [user, isStaff, recordAudit, notify],
  );

  const deleteOffer = useCallback(
    async (id: string) => {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      if (user && isStaff) {
        try {
          await deleteDoc(doc(db, 'offers', id));
        } catch {
          // Ignore demo-only
        }
      }
    },
    [user, isStaff],
  );

  const saveFacility = useCallback(
    async (facility: Facility) => {
      setFacilities((prev) => {
        const exists = prev.some((f) => f.id === facility.id);
        return exists ? prev.map((f) => (f.id === facility.id ? facility : f)) : [facility, ...prev];
      });
      if (user && isStaff) {
        try {
          const { id, ...payload } = facility;
          await setDoc(doc(db, 'facilities', id), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `facilities/${facility.id}`);
        }
      }
      notify(`Facility "${facility.name}" updated.`);
    },
    [user, isStaff, notify],
  );

  const submitEventInquiry = useCallback(
    async (inquiry: EventInquiry) => {
      setEventInquiries((prev) => [inquiry, ...prev]);
      try {
        const { id, ...payload } = inquiry;
        await setDoc(doc(db, 'eventInquiries', id), payload);
      } catch {
        // Resilient local state
      }
      notify('Event quotation request submitted.');
    },
    [notify],
  );

  const submitConciergeRequest = useCallback(
    async (req: ConciergeRequest) => {
      const next = { ...req, guestUid: user?.uid || '' };
      setConciergeRequests((prev) => [next, ...prev]);
      try {
        const { id, ...payload } = next;
        await setDoc(doc(db, 'conciergeRequests', id), payload);
      } catch {
        // Resilient local state
      }
      notify('Your request has been received by our concierge desk.');
    },
    [user, notify],
  );

  const submitReview = useCallback(
    async (review: GuestReview) => {
      setReviews((prev) => [review, ...prev]);
      if (user) {
        try {
          const { id, ...payload } = review;
          await setDoc(doc(db, 'guestReviews', id), {
            ...payload,
            guestUid: user.uid,
            approved: isStaff ? review.approved : false,
          });
        } catch {
          // Local state retained
        }
      }
      notify('Thank you — your review has been submitted for moderation.');
    },
    [user, isStaff, notify],
  );

  const approveReview = useCallback(
    async (id: string, approved: boolean) => {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved } : r)));
      if (user && isStaff) {
        try {
          await updateDoc(doc(db, 'guestReviews', id), { approved });
        } catch {
          // Demo review
        }
      }
    },
    [user, isStaff],
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const id = `sub-${Date.now()}`;
      try {
        await setDoc(doc(db, 'newsletter', id), {
          email: sanitizeText(email, 160),
          createdAt: new Date().toISOString(),
        });
      } catch {
        // Graceful offline/guest handling
      }
      notify('You are subscribed to JOPRESTEP privileges and seasonal releases.');
    },
    [notify],
  );

  const updateCMSContent = useCallback(
    async (next: HotelCMSContent) => {
      setCmsContent(next);
      if (user && isStaff) {
        try {
          await setDoc(doc(db, 'siteContent', 'cms'), {
            section: 'cms',
            data: next,
            updatedAt: new Date().toISOString(),
          });
          await recordAudit('UPDATE_CMS', 'siteContent', 'cms', 'Updated website CMS content');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'siteContent/cms');
        }
      }
      notify('Website content changes published.');
    },
    [user, isStaff, recordAudit, notify],
  );

  const updateSettings = useCallback(
    async (next: HotelSettings) => {
      setSettings(next);
      setCurrency(next.currency);
      if (user && isStaff) {
        try {
          await setDoc(doc(db, 'siteContent', 'settings'), {
            section: 'settings',
            data: next,
            updatedAt: new Date().toISOString(),
          });
          await recordAudit('UPDATE_SETTINGS', 'siteContent', 'settings', 'Updated hotel pricing & operations settings');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'siteContent/settings');
        }
      }
      notify('Hotel settings updated.');
    },
    [user, isStaff, recordAudit, notify],
  );

  const saveStaffAccount = useCallback(
    async (staff: StaffAccount) => {
      setStaffAccounts((prev) => {
        const exists = prev.some((s) => s.id === staff.id);
        return exists ? prev.map((s) => (s.id === staff.id ? staff : s)) : [staff, ...prev];
      });
      if (user && staffRole === 'super_admin') {
        try {
          const { id, ...payload } = staff;
          await setDoc(doc(db, 'staff', id), payload);
          await recordAudit('SAVE_STAFF', 'staff', id, `Assigned ${staff.role} to ${staff.email}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `staff/${staff.id}`);
        }
      }
      notify(`Staff profile for ${staff.name} saved.`);
    },
    [user, staffRole, recordAudit, notify],
  );

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      const merged: UserProfile = {
        uid: user.uid,
        displayName: userProfile?.displayName || user.displayName || 'Valued Guest',
        email: userProfile?.email || user.email || '',
        phone: userProfile?.phone || '',
        preferences: userProfile?.preferences || '',
        favouriteRoomIds: userProfile?.favouriteRoomIds || [],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      setUserProfile(merged);
      try {
        await setDoc(doc(db, 'users', user.uid), merged, { merge: true });
        notify('Guest profile updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, userProfile, notify],
  );

  const toggleFavouriteRoom = useCallback(
    async (roomId: string) => {
      if (!user) {
        notify('Sign in to your Guest Portal to save favourite rooms.');
        return;
      }
      const current = userProfile?.favouriteRoomIds || [];
      const next = current.includes(roomId)
        ? current.filter((id) => id !== roomId)
        : [...current, roomId].slice(0, 50);
      await updateUserProfile({ favouriteRoomIds: next });
    },
    [user, userProfile, updateUserProfile, notify],
  );

  const seedFirestoreCatalog = useCallback(async () => {
    if (!user || !isStaff) return 0;
    let count = 0;
    for (const room of rooms.slice(0, 5)) {
      const { id, ...payload } = room;
      await setDoc(doc(db, 'rooms', id), payload);
      count += 1;
    }
    for (const item of menuItems.slice(0, 5)) {
      const { id, ...payload } = item;
      await setDoc(doc(db, 'menuItems', id), payload);
      count += 1;
    }
    await recordAudit('SEED_CATALOG', 'rooms', 'batch', `Published ${count} catalog records to Firestore`);
    notify(`Published ${count} catalog records to Firestore.`);
    return count;
  }, [user, isStaff, rooms, menuItems, recordAudit, notify]);

  return (
    <HotelContext.Provider
      value={{
        currentPage,
        navigate,
        selectedRoomId,
        setSelectedRoomId,
        activeQrSlug,
        searchCriteria,
        setSearchCriteria,
        authReady,
        user,
        userProfile,
        staffRole,
        isStaff,
        loginWithGoogle,
        logout,
        rooms,
        bookings,
        menuItems,
        orders,
        tableReservations,
        qrCodes,
        offers,
        facilities,
        gallery,
        eventSpaces: SAMPLE_EVENT_SPACES,
        eventInquiries,
        reviews,
        conciergeRequests,
        staffAccounts,
        auditLogs,
        cmsContent,
        settings,
        gateways,
        currency,
        setCurrency,
        saveBooking,
        updateBooking,
        saveRoom,
        deleteRoom,
        saveMenuItem,
        deleteMenuItem,
        placeRestaurantOrder,
        updateOrderStatus,
        createTableReservation,
        saveQRCode,
        deleteQRCode,
        saveOffer,
        deleteOffer,
        saveFacility,
        submitEventInquiry,
        submitConciergeRequest,
        submitReview,
        approveReview,
        subscribeNewsletter,
        updateCMSContent,
        updateSettings,
        saveStaffAccount,
        updateUserProfile,
        toggleFavouriteRoom,
        seedFirestoreCatalog,
        lastNotification,
        notify,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used inside HotelProvider');
  return ctx;
}
