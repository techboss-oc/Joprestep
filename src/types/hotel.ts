export type RoomCategory =
  | 'Standard'
  | 'Deluxe'
  | 'Executive'
  | 'Suite'
  | 'Presidential Suite';

export type RoomStatus = 'available' | 'maintenance' | 'inactive';

export interface Room {
  id: string;
  name: string;
  slug: string;
  category: RoomCategory;
  description: string;
  sizeSqm: number;
  bedConfiguration: string;
  maxAdults: number;
  maxChildren: number;
  totalUnits: number;
  nightlyRate: number;
  weekendRateMultiplier: number;
  extraGuestFee: number;
  amenities: string[];
  images: string[];
  status: RoomStatus;
  featured: boolean;
  isSample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type PaymentMethod = 'paystack' | 'flutterwave' | 'bank_transfer' | 'pay_at_hotel';

export type PaymentStatus =
  | 'unpaid'
  | 'pending_verification'
  | 'deposit_paid'
  | 'paid'
  | 'failed'
  | 'refunded';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'modification_requested'
  | 'cancellation_requested'
  | 'cancelled';

export interface Booking {
  id: string;
  reference: string;
  guestUid?: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  subtotal: number;
  taxesAndFees: number;
  discountAmount: number;
  promoCode?: string;
  totalAmount: number;
  depositAmount: number;
  amountPaid: number;
  currency: CurrencyCode;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  status: BookingStatus;
  specialRequests?: string;
  source: 'online' | 'walk_in' | 'corporate';
  createdAt: string;
  updatedAt?: string;
}

export type MenuCategory =
  | 'Starters'
  | 'Mains'
  | 'Nigerian Classics'
  | 'Grill & Seafood'
  | 'Desserts'
  | 'Signature Cocktails'
  | 'Wines & Champagne'
  | 'Non-Alcoholic';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  venue: 'restaurant' | 'bar' | 'both';
  description: string;
  price: number;
  available: boolean;
  chefRecommended: boolean;
  dietaryTags: string[];
  allergens: string[];
  imageUrl?: string;
  isSample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStatus = 'new' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderLineItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface RestaurantOrder {
  id: string;
  orderNumber: string;
  guestUid?: string;
  guestName: string;
  deliveryType: 'table' | 'room_service' | 'bar';
  locationLabel: string;
  items: OrderLineItem[];
  subtotal: number;
  serviceCharge: number;
  totalAmount: number;
  currency: CurrencyCode;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface TableReservation {
  id: string;
  guestUid?: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  date: string;
  time: string;
  guests: number;
  seatingArea: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'seated' | 'cancelled';
  createdAt: string;
}

export interface QRCodeConfig {
  id: string;
  label: string;
  venue: 'restaurant' | 'bar' | 'table' | 'room_service';
  tableOrRoom?: string;
  slug: string;
  active: boolean;
  createdAt: string;
}

export interface SpecialOffer {
  id: string;
  title: string;
  category: 'Weekend' | 'Honeymoon' | 'Seasonal' | 'Corporate' | 'Long-Stay' | 'Exclusive';
  summary: string;
  details: string;
  promoCode: string;
  discountPercent: number;
  validUntil: string;
  active: boolean;
  isSample?: boolean;
}

export interface Facility {
  id: string;
  name: string;
  category: string;
  description: string;
  hours: string;
  confirmed: boolean;
  imageUrl?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Rooms' | 'Restaurant' | 'Facilities' | 'Events' | 'Architecture';
  imageUrl: string;
  caption: string;
}

export interface EventSpace {
  id: string;
  name: string;
  capacityBanquet: number;
  capacityTheater: number;
  sizeSqm: number;
  description: string;
  features: string[];
  imageUrl: string;
}

export interface EventInquiry {
  id: string;
  organizerName: string;
  email: string;
  phone?: string;
  organization?: string;
  spaceName: string;
  eventDate: string;
  guestCount: number;
  eventType: string;
  notes?: string;
  status: 'new' | 'quoted' | 'confirmed' | 'declined';
  createdAt: string;
}

export interface GuestReview {
  id: string;
  guestUid?: string;
  guestName: string;
  stayLabel: string;
  rating: number;
  comment: string;
  approved: boolean;
  isSample?: boolean;
  createdAt: string;
}

export interface ConciergeRequest {
  id: string;
  type: 'contact' | 'airport_transfer' | 'housekeeping' | 'lost_and_found' | 'corporate';
  guestUid?: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

export type StaffRole =
  | 'super_admin'
  | 'hotel_manager'
  | 'receptionist'
  | 'accountant'
  | 'restaurant_manager'
  | 'restaurant_staff'
  | 'content_editor';

export interface StaffAccount {
  id: string;
  uid?: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  summary: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  preferences: string;
  favouriteRoomIds: string[];
  birthday?: string;
  anniversary?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CurrencyCode = 'NGN' | 'USD' | 'GBP' | 'EUR';

export interface HotelSettings {
  currency: CurrencyCode;
  vatPercent: number;
  serviceChargePercent: number;
  depositPercent: number;
  seasonalMultiplier: number;
  seasonalLabel: string;
  allowPayAtHotel: boolean;
  allowBankTransfer: boolean;
  enableOnlineFoodOrdering: boolean;
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
  };
  cancellationPolicy: string;
  checkInTime: string;
  checkOutTime: string;
}

export interface HotelCMSContent {
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  introTitle: string;
  introBody: string;
  aboutStory: string;
  aboutMission: string;
  aboutVision: string;
  aboutPhilosophy: string;
  leadership: Array<{
    id: string;
    name: string;
    role: string;
    bio: string;
  }>;
  timeline: Array<{
    phase: string;
    title: string;
    description: string;
  }>;
  contact: {
    address: string;
    cityCountry: string;
    phone: string;
    whatsappNumber: string;
    email: string;
    reservationsEmail: string;
    eventsEmail: string;
    directionsSummary: string;
    mapLat: number;
    mapLng: number;
    mapIsPlaceholder: boolean;
  };
  restaurant: {
    name: string;
    tagline: string;
    description: string;
    breakfastHours: string;
    lunchDinnerHours: string;
    barHours: string;
  };
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
}

export interface PaymentGatewayStatus {
  paystackConfigured: boolean;
  flutterwaveConfigured: boolean;
  emailConfigured: boolean;
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'rooms'
  | 'dining'
  | 'menu'
  | 'experiences'
  | 'gallery'
  | 'offers'
  | 'events'
  | 'contact'
  | 'booking'
  | 'portal'
  | 'admin'
  | 'privacy'
  | 'terms';

export interface BookingSearchCriteria {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  roomCategory: RoomCategory | 'All';
}
