# ShopForge — Custom E-Commerce Platform

Full-stack e-commerce solution for a fashion retailer. **40% faster load times** vs their previous Shopify setup via Next.js SSR. Paystack integration for Nigerian payments.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, TailwindCSS |
| Backend | Next.js API Routes |
| Database | MongoDB (Mongoose) |
| Auth | NextAuth.js |
| Payments | Paystack API |
| Media | Cloudinary |
| Deploy | Vercel |

## Project Structure

```
shopforge/
├── app/
│   ├── (store)/
│   │   ├── page.tsx              # Homepage
│   │   ├── products/page.tsx     # Product listing (SSR + ISR)
│   │   └── checkout/page.tsx     # Multi-step checkout
│   ├── (admin)/
│   │   └── orders/page.tsx       # Admin order management
│   └── api/
│       ├── products/route.ts     # Products CRUD
│       ├── orders/route.ts       # Order create + list
│       └── paystack/
│           └── webhook/route.ts  # HMAC-verified webhook handler
├── models/
│   ├── Product.ts                # Mongoose schema + full-text index
│   └── Order.ts                  # Order + embedded items
├── lib/
│   ├── db.ts                     # MongoDB singleton connection
│   └── paystack.ts               # Paystack SDK wrapper
└── .env.local.example
```

## Quick Start

```bash
git clone https://github.com/michelllepiper/shopforge.git
cd shopforge
npm install
cp .env.local.example .env.local
# fill in MONGODB_URI, NEXTAUTH_SECRET, PAYSTACK keys, Cloudinary credentials
npm run dev     # http://localhost:3000
```

## Results

- Page load: 4.2s → 2.5s (40% improvement)
- Conversion rate: 1.8% → 2.4%
- Mobile bounce rate: down 22%
- Lighthouse score: 95+

---
Built by [Michelle Piper](https://github.com/michelllepiper)
