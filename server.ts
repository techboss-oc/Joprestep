import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_SETTINGS,
  SAMPLE_BOOKINGS,
  SAMPLE_OFFERS,
  SAMPLE_ROOMS,
} from './src/data/seedData';
import {
  calculateBookingPrice,
  generateBookingReference,
  getAvailableUnitsForRoom,
  sanitizeText,
  validateBookingInput,
} from './src/utils/bookingEngine';
import type { Booking, PaymentMethod } from './src/types/hotel';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Trust reverse proxy headers in Cloud Run / AI Studio
app.set('trust proxy', 1);

// Capture raw body for Paystack / Flutterwave webhook signature verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
    },
  }),
);

// Lightweight sliding-window rate limiter for sensitive endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please pause briefly and try again.',
      });
    }
    bucket.count += 1;
    return next();
  };
}

// Server-side transactional reservation ledger to prevent double-booking
const serverBookings: Booking[] = [...SAMPLE_BOOKINGS];
const verifiedPaymentRefs = new Map<
  string,
  { provider: 'paystack' | 'flutterwave'; amount: number; status: 'verified' | 'failed'; verifiedAt: string }
>();

function getGatewayReadiness() {
  return {
    paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_SECRET_KEY.trim().length > 10),
    flutterwaveConfigured: Boolean(
      process.env.FLUTTERWAVE_SECRET_KEY && process.env.FLUTTERWAVE_SECRET_KEY.trim().length > 10,
    ),
    emailConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
  };
}

// 1. Health & Integration Readiness
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'JOPRESTEP HOTELS LIMITED Reservation Engine',
    timestamp: new Date().toISOString(),
    gateways: getGatewayReadiness(),
  });
});

// 2. Server-side Authoritative Availability & Pricing Calculation
app.post('/api/booking/calculate', rateLimit(60, 60_000), (req, res) => {
  const { roomId, checkIn, checkOut, roomsCount = 1, adults = 2, children = 0, promoCode = '' } = req.body || {};
  const room = SAMPLE_ROOMS.find((r) => r.id === String(roomId));
  if (!room) {
    return res.status(404).json({ error: 'Selected room category was not found.' });
  }

  const availableUnits = getAvailableUnitsForRoom(room, serverBookings, String(checkIn || ''), String(checkOut || ''));
  const pricing = calculateBookingPrice({
    room,
    checkIn: String(checkIn || ''),
    checkOut: String(checkOut || ''),
    roomsCount: Number(roomsCount) || 1,
    adults: Number(adults) || 2,
    children: Number(children) || 0,
    settings: DEFAULT_SETTINGS,
    promoCode: String(promoCode || ''),
    offers: SAMPLE_OFFERS,
  });

  return res.json({
    roomId: room.id,
    availableUnits,
    isAvailable: availableUnits >= (Number(roomsCount) || 1) && pricing.nights >= 1,
    pricing,
  });
});

// 3. Transactional Booking Reservation (Double-Booking Guard)
app.post('/api/booking/reserve', rateLimit(25, 60_000), (req, res) => {
  const body = req.body || {};
  const guestName = sanitizeText(String(body.guestName || ''), 120);
  const guestEmail = sanitizeText(String(body.guestEmail || ''), 160);
  const guestPhone = sanitizeText(String(body.guestPhone || ''), 40);
  const specialRequests = sanitizeText(String(body.specialRequests || ''), 800);
  const checkIn = sanitizeText(String(body.checkIn || ''), 20);
  const checkOut = sanitizeText(String(body.checkOut || ''), 20);
  const adults = Math.max(1, Math.min(20, Number(body.adults) || 1));
  const children = Math.max(0, Math.min(20, Number(body.children) || 0));
  const roomsCount = Math.max(1, Math.min(20, Number(body.roomsCount) || 1));
  const promoCode = sanitizeText(String(body.promoCode || ''), 40);
  const paymentMethod = String(body.paymentMethod || 'pay_at_hotel') as PaymentMethod;
  const guestUid = sanitizeText(String(body.guestUid || ''), 128);

  if (!['paystack', 'flutterwave', 'bank_transfer', 'pay_at_hotel'].includes(paymentMethod)) {
    return res.status(400).json({ error: 'Unsupported payment method.' });
  }

  const validationError = validateBookingInput({
    guestName,
    guestEmail,
    guestPhone,
    checkIn,
    checkOut,
    adults,
    roomsCount,
  });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  // Allow custom room payloads synchronized from Firestore CMS while enforcing server sanity bounds
  const room =
    SAMPLE_ROOMS.find((r) => r.id === String(body.roomId)) ||
    (body.roomSnapshot && typeof body.roomSnapshot.nightlyRate === 'number'
      ? {
          ...SAMPLE_ROOMS[0],
          id: sanitizeText(String(body.roomId), 128),
          name: sanitizeText(String(body.roomSnapshot.name || 'Suite'), 120),
          nightlyRate: Math.max(0, Number(body.roomSnapshot.nightlyRate)),
          totalUnits: Math.max(1, Number(body.roomSnapshot.totalUnits) || 1),
          weekendRateMultiplier: Math.max(1, Number(body.roomSnapshot.weekendRateMultiplier) || 1.15),
          extraGuestFee: Math.max(0, Number(body.roomSnapshot.extraGuestFee) || 0),
          status: 'available' as const,
        }
      : null);

  if (!room) {
    return res.status(404).json({ error: 'Room category could not be verified.' });
  }

  // Transactional availability verification to prevent double booking
  const availableUnits = getAvailableUnitsForRoom(room, serverBookings, checkIn, checkOut);
  if (availableUnits < roomsCount) {
    return res.status(409).json({
      error: `Only ${availableUnits} unit(s) remain for ${room.name} on your selected dates.`,
      availableUnits,
    });
  }

  const pricing = calculateBookingPrice({
    room,
    checkIn,
    checkOut,
    roomsCount,
    adults,
    children,
    settings: DEFAULT_SETTINGS,
    promoCode,
    offers: SAMPLE_OFFERS,
  });

  const reference = generateBookingReference();
  const nowIso = new Date().toISOString();

  // Never mark online payment methods as paid on reserve — requires provider server verification
  const initialPaymentStatus =
    paymentMethod === 'bank_transfer' ? 'pending_verification' : 'unpaid';
  const initialBookingStatus = paymentMethod === 'pay_at_hotel' ? 'confirmed' : 'pending';

  const booking: Booking = {
    id: `bk-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    reference,
    guestUid,
    guestName,
    guestEmail,
    guestPhone,
    roomId: room.id,
    roomName: room.name,
    checkIn,
    checkOut,
    nights: pricing.nights,
    adults,
    children,
    roomsCount,
    subtotal: pricing.subtotal,
    taxesAndFees: pricing.taxesAndFees,
    discountAmount: pricing.discountAmount,
    promoCode: pricing.appliedPromoCode || '',
    totalAmount: pricing.totalAmount,
    depositAmount: pricing.depositAmount,
    amountPaid: 0,
    currency: 'NGN',
    paymentMethod,
    paymentStatus: initialPaymentStatus,
    paymentReference: reference,
    status: initialBookingStatus,
    specialRequests,
    source: 'online',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  serverBookings.unshift(booking);

  return res.status(201).json({
    booking,
    pricing,
    gateways: getGatewayReadiness(),
    emailDispatch: getGatewayReadiness().emailConfigured
      ? 'queued'
      : 'not_configured_set_smtp_env_vars',
  });
});

// 4. Paystack Server-Side Payment Initialization (NEVER simulates a real payment)
app.post('/api/payments/paystack/initialize', rateLimit(20, 60_000), async (req, res) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey) {
    return res.status(503).json({
      configured: false,
      provider: 'paystack',
      error:
        'Paystack API credentials are not configured on the server. Add PAYSTACK_SECRET_KEY in environment secrets to enable live Paystack checkout, or choose Bank Transfer / Pay at Hotel.',
    });
  }

  const { email, amountNGN, reference, callbackUrl } = req.body || {};
  if (!email || !amountNGN || Number(amountNGN) <= 0 || !reference) {
    return res.status(400).json({ error: 'Valid email, amount, and booking reference are required.' });
  }

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: String(email),
        amount: Math.round(Number(amountNGN) * 100), // Paystack expects Kobo
        reference: String(reference),
        currency: 'NGN',
        callback_url: typeof callbackUrl === 'string' && callbackUrl.startsWith('http') ? callbackUrl : undefined,
      }),
    });
    const payload = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; access_code?: string; reference?: string };
    };
    if (!response.ok || !payload.status) {
      return res.status(502).json({ error: payload.message || 'Paystack initialization failed.' });
    }
    return res.json({
      configured: true,
      authorizationUrl: payload.data?.authorization_url,
      reference: payload.data?.reference,
    });
  } catch {
    return res.status(502).json({ error: 'Unable to reach Paystack API. Please try again.' });
  }
});

// 5. Paystack Server-Side Payment Verification
app.get('/api/payments/paystack/verify/:reference', rateLimit(30, 60_000), async (req, res) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey) {
    return res.status(503).json({
      configured: false,
      verified: false,
      error: 'PAYSTACK_SECRET_KEY is not configured on the server.',
    });
  }

  const reference = sanitizeText(String(req.params.reference || ''), 80);
  if (!/^[a-zA-Z0-9_\-]+$/.test(reference)) {
    return res.status(400).json({ error: 'Invalid payment reference.' });
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
      },
    );
    const payload = (await response.json()) as {
      status?: boolean;
      data?: { status?: string; amount?: number; reference?: string };
    };
    const isSuccess = Boolean(payload.status && payload.data?.status === 'success');
    const amountNGN = Math.round((payload.data?.amount || 0) / 100);

    if (isSuccess) {
      verifiedPaymentRefs.set(reference, {
        provider: 'paystack',
        amount: amountNGN,
        status: 'verified',
        verifiedAt: new Date().toISOString(),
      });
      const existing = serverBookings.find((b) => b.reference === reference);
      if (existing) {
        existing.paymentStatus = amountNGN >= existing.totalAmount ? 'paid' : 'deposit_paid';
        existing.amountPaid = amountNGN;
        existing.status = 'confirmed';
        existing.updatedAt = new Date().toISOString();
      }
    }

    return res.json({
      configured: true,
      verified: isSuccess,
      amountNGN,
      status: payload.data?.status || 'failed',
    });
  } catch {
    return res.status(502).json({ verified: false, error: 'Paystack verification request failed.' });
  }
});

// 6. Paystack Webhook with HMAC SHA-512 Verification
app.post('/api/payments/webhook/paystack', (req, res) => {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET?.trim() || process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    return res.status(503).json({ error: 'Paystack webhook secret not configured.' });
  }
  const signature = req.headers['x-paystack-signature'];
  const rawBody = (req as express.Request & { rawBody?: Buffer }).rawBody;
  if (!signature || !rawBody) {
    return res.status(400).json({ error: 'Missing webhook signature or payload.' });
  }

  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  if (
    typeof signature !== 'string' ||
    signature.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  ) {
    return res.status(401).json({ error: 'Invalid Paystack webhook signature.' });
  }

  const event = req.body as { event?: string; data?: { reference?: string; amount?: number } };
  if (event.event === 'charge.success' && event.data?.reference) {
    const amountNGN = Math.round((event.data.amount || 0) / 100);
    const ref = event.data.reference;
    verifiedPaymentRefs.set(ref, {
      provider: 'paystack',
      amount: amountNGN,
      status: 'verified',
      verifiedAt: new Date().toISOString(),
    });
    const booking = serverBookings.find((b) => b.reference === ref);
    if (booking) {
      booking.amountPaid = amountNGN;
      booking.paymentStatus = amountNGN >= booking.totalAmount ? 'paid' : 'deposit_paid';
      booking.status = 'confirmed';
      booking.updatedAt = new Date().toISOString();
    }
  }
  return res.sendStatus(200);
});

// 7. Flutterwave Server-Side Initialization (NEVER simulates a real payment)
app.post('/api/payments/flutterwave/initialize', rateLimit(20, 60_000), async (req, res) => {
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
  if (!secretKey) {
    return res.status(503).json({
      configured: false,
      provider: 'flutterwave',
      error:
        'Flutterwave API credentials are not configured on the server. Add FLUTTERWAVE_SECRET_KEY in environment secrets to enable live Flutterwave checkout, or choose Bank Transfer / Pay at Hotel.',
    });
  }

  const { email, guestName, amountNGN, reference, redirectUrl } = req.body || {};
  if (!email || !amountNGN || Number(amountNGN) <= 0 || !reference) {
    return res.status(400).json({ error: 'Valid email, amount, and reference are required.' });
  }

  try {
    const response = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: String(reference),
        amount: Number(amountNGN),
        currency: 'NGN',
        redirect_url: typeof redirectUrl === 'string' && redirectUrl.startsWith('http') ? redirectUrl : process.env.APP_URL || 'http://localhost:3000',
        customer: {
          email: String(email),
          name: sanitizeText(String(guestName || 'Hotel Guest'), 120),
        },
        customizations: {
          title: 'JOPRESTEP HOTELS LIMITED',
          description: `Room Reservation ${reference}`,
        },
      }),
    });
    const payload = (await response.json()) as { status?: string; message?: string; data?: { link?: string } };
    if (!response.ok || payload.status !== 'success') {
      return res.status(502).json({ error: payload.message || 'Flutterwave initialization failed.' });
    }
    return res.json({
      configured: true,
      authorizationUrl: payload.data?.link,
      reference,
    });
  } catch {
    return res.status(502).json({ error: 'Unable to reach Flutterwave API.' });
  }
});

// 8. Flutterwave Server-Side Verification & Webhook
app.get('/api/payments/flutterwave/verify/:transactionId', rateLimit(30, 60_000), async (req, res) => {
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
  if (!secretKey) {
    return res.status(503).json({
      configured: false,
      verified: false,
      error: 'FLUTTERWAVE_SECRET_KEY is not configured on the server.',
    });
  }
  const txId = sanitizeText(String(req.params.transactionId || ''), 40);
  if (!/^\d+$/.test(txId)) {
    return res.status(400).json({ error: 'Invalid Flutterwave transaction ID.' });
  }
  try {
    const response = await fetch(
      `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(txId)}/verify`,
      { headers: { Authorization: `Bearer ${secretKey}` } },
    );
    const payload = (await response.json()) as {
      status?: string;
      data?: { status?: string; amount?: number; tx_ref?: string };
    };
    const isSuccess = Boolean(payload.status === 'success' && payload.data?.status === 'successful');
    return res.json({
      configured: true,
      verified: isSuccess,
      amountNGN: payload.data?.amount || 0,
      reference: payload.data?.tx_ref,
    });
  } catch {
    return res.status(502).json({ verified: false, error: 'Flutterwave verification failed.' });
  }
});

app.post('/api/payments/webhook/flutterwave', (req, res) => {
  const webhookHash = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
  if (!webhookHash) {
    return res.status(503).json({ error: 'Flutterwave webhook hash not configured.' });
  }
  const incomingHash = req.headers['verif-hash'];
  if (typeof incomingHash !== 'string' || incomingHash !== webhookHash) {
    return res.status(401).json({ error: 'Invalid Flutterwave webhook signature.' });
  }
  const payload = req.body as { event?: string; data?: { tx_ref?: string; amount?: number; status?: string } };
  if (payload.event === 'charge.completed' && payload.data?.status === 'successful' && payload.data.tx_ref) {
    const ref = payload.data.tx_ref;
    const amount = Number(payload.data.amount || 0);
    verifiedPaymentRefs.set(ref, {
      provider: 'flutterwave',
      amount,
      status: 'verified',
      verifiedAt: new Date().toISOString(),
    });
    const booking = serverBookings.find((b) => b.reference === ref);
    if (booking) {
      booking.amountPaid = amount;
      booking.paymentStatus = amount >= booking.totalAmount ? 'paid' : 'deposit_paid';
      booking.status = 'confirmed';
      booking.updatedAt = new Date().toISOString();
    }
  }
  return res.sendStatus(200);
});

// 9. SEO Sitemap & Robots.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const routes = ['', '/rooms', '/dining', '/menu', '/experiences', '/offers', '/events', '/gallery', '/about', '/contact'];
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${baseUrl}${r}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r === '' ? '1.0' : '0.8'}</priority>
  </url>`,
    )
    .join('\n');

  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
  );
});

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JOPRESTEP HOTELS LIMITED server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
