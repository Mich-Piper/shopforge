# ShopForge — Custom E-Commerce Platform

A full-stack e-commerce solution built for a fashion retailer. Achieved **40% faster load times** versus their previous Shopify setup through server-side rendering with Next.js.

## Features

- **SSR with Next.js** — product pages pre-rendered for SEO and speed (95+ Lighthouse score)
- **Inventory management** — real-time stock tracking, low-stock alerts, bulk SKU management
- **Paystack integration** — Nigerian payment gateway with card, bank transfer, and USSD support
- **Cloudinary CDN** — automatic image optimisation, responsive srcsets, lazy loading
- **Admin dashboard** — order management, fulfilment tracking, customer CRM
- **Cart & checkout** — persistent cart (localStorage + server sync), guest + account checkout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, TailwindCSS |
| Backend | Next.js API Routes |
| Database | MongoDB (Mongoose ODM) |
| Auth | NextAuth.js (JWT strategy) |
| Payments | Paystack API |
| Media | Cloudinary |
| Deployment | Vercel |

## Project Structure

```
shopforge/
├── app/
│   ├── (store)/             # Customer-facing storefront
│   │   ├── page.tsx         # Homepage
│   │   ├── products/        # Product listing + detail pages
│   │   ├── cart/            # Cart page
│   │   └── checkout/        # Multi-step checkout flow
│   ├── (admin)/             # Password-protected admin area
│   │   ├── orders/          # Order management
│   │   ├── products/        # Product CRUD
│   │   └── customers/       # Customer CRM
│   └── api/
│       ├── products/        # Product endpoints
│       ├── orders/          # Order processing
│       ├── paystack/        # Payment + webhook handlers
│       └── auth/            # NextAuth handlers
├── components/
│   ├── ProductCard.tsx
│   ├── CartDrawer.tsx
│   ├── CheckoutForm.tsx
│   └── AdminTable.tsx
├── lib/
│   ├── db.ts                # MongoDB connection
│   ├── paystack.ts          # Paystack SDK wrapper
│   └── cloudinary.ts        # Image upload helpers
├── models/
│   ├── Product.ts
│   ├── Order.ts
│   └── Customer.ts
└── types/
    └── index.ts
```

## Getting Started

```bash
git clone https://github.com/michelllepiper/shopforge.git
cd shopforge
npm install
cp .env.local.example .env.local
npm run dev
```

### Environment Variables

```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
PAYSTACK_SECRET_KEY=sk_test_...
PAYSTACK_PUBLIC_KEY=pk_test_...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

## Key Implementation Details

### Paystack Webhook Handler
```typescript
// app/api/paystack/webhook/route.ts
export async function POST(req: Request) {
  const signature = req.headers.get('x-paystack-signature');
  const body = await req.text();

  // Verify HMAC-SHA512 signature
  const hash = createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
    .update(body).digest('hex');

  if (hash !== signature) return new Response('Unauthorized', { status: 401 });

  const event = JSON.parse(body);
  if (event.event === 'charge.success') {
    await Order.findOneAndUpdate(
      { reference: event.data.reference },
      { status: 'paid', paidAt: new Date() }
    );
  }
  return new Response('OK');
}
```

### SSR Product Page
```typescript
// app/(store)/products/[slug]/page.tsx
export async function generateStaticParams() {
  const products = await Product.find({}, 'slug').lean();
  return products.map(p => ({ slug: p.slug }));
}

export default async function ProductPage({ params }) {
  const product = await Product.findOne({ slug: params.slug }).lean();
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
```

## Results

- Load time reduced from 4.2s → 2.5s (40% improvement)
- Conversion rate increased from 1.8% → 2.4% post-launch
- Mobile bounce rate dropped 22%

---

Built by [Michelle Piper](https://github.com/michelllepiper)
