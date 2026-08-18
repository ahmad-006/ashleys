# Ashley's - Premium E-Commerce Platform

A high-performance, full-stack e-commerce platform built with the bleeding-edge Next.js 16 App Router. Designed for a premium user experience, this platform features a completely custom dynamic layout builder, real-time inventory management, advanced server-side SEO generation, and secure authentication.

![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Core Features

### 🛍️ Premium Storefront
- **Dynamic Homepage Builder:** Admins can construct the homepage directly from the dashboard using alternating "light" and "mist" themed product carousels (e.g., Top Selling, New Arrivals, Featured).
- **Intelligent Search Palette:** Global `<kbd>⌘</kbd> + <kbd>K</kbd>` modal for instant, debounced product discovery and seamless keyboard navigation.
- **Optimistic Cart & Wishlist:** UI state updates instantly via `useOptimistic` hooks, while syncing asynchronously with the database to guarantee zero-latency user interactions.
- **Premium UX/UI:** Fluid route-transition animations, custom loaders, and skeleton fallbacks utilizing React Suspense to prevent layout shift.

### 🛡️ Protected Admin Engine
- **Inventory Management:** Full CRUD operations for products, variants, brands, and dynamic categories.
- **Order Fulfillment:** Comprehensive tracking system allowing admins to manage statuses (Pending, Shipped, Delivered, Cancelled) with automatic inventory re-locking on cancellations.
- **Live Analytics:** Real-time dashboard calculating gross revenue, active orders, and top-selling SKUs.

### ⚡ Performance & Architecture
- **Next.js 16 Dynamic I/O:** Fully migrated to `cacheComponents: true` architecture.
- **Partial Prerendering (PPR):** Static shells (like headers and footers) are served instantly from the edge, while dynamic user-specific data (like the cart and wishlist) streams in behind Suspense boundaries.
- **Server Actions:** 100% of mutations (adding to cart, updating orders) bypass traditional REST APIs, utilizing secure, type-safe Next.js Server Actions.
- **Singleton DB Pooling:** Optimized PostgreSQL connection management to prevent TCP leaks during Turbopack hot-reloads, ensuring `<300ms` query responses even on scale-to-zero databases.

### 🔍 Advanced SEO
- **Automated Sitemaps & Robots:** `sitemap.xml` dynamically queries the database for all active product and collection slugs.
- **JSON-LD Rich Snippets:** Google Search integration displaying exact prices and "In Stock" statuses.
- **Dynamic OpenGraph:** Automated rendering of product-specific social media sharing cards for WhatsApp, Twitter, and iMessage.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.17+)
- A PostgreSQL Database (e.g., [Neon.tech](https://neon.tech))
- A Cloudinary account (for image hosting)

### 1. Clone the repository
```bash
git clone https://github.com/ahmad-006/ashleys.git
cd ashleys
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root of the project and add the following keys:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Your PostgreSQL connection string (pooled) |
| `NEXT_PUBLIC_SITE_URL` | Your absolute domain (e.g., `https://ashleys-eosin.vercel.app`) |
| `AUTH_SECRET` | NextAuth encryption key (Generate via `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret |

### 4. Database Setup
Push the Prisma schema to your database to create the tables:
```bash
npx prisma db push
```

*(Optional)* Seed the database with sample categories and admin accounts:
```bash
node prisma/seed.js
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```text
ashleys/
├── src/
│   ├── app/                 # Next.js App Router (Pages, API Routes, Layouts)
│   │   ├── (public)/        # Storefront pages (Products, Checkout, Home)
│   │   ├── account/         # Protected user portal
│   │   ├── admin/           # Protected admin dashboard
│   │   └── api/             # Webhooks and NextAuth endpoints
│   ├── components/          # Reusable React components (UI, Layout, Auth)
│   ├── lib/                 # Utilities (Prisma DB client, Data fetchers, Formatters)
│   └── auth.js              # NextAuth.js Configuration
├── prisma/                  # Database schema & Seed scripts
└── public/                  # Static assets (Favicons, Placeholders)
```

## 🛠️ Deployment (Vercel)

This application is highly optimized for the Vercel Edge network.

1. Push your code to GitHub.
2. Import the repository into your Vercel Dashboard.
3. Add your Database and Authentication Environment Variables.
4. Vercel will automatically detect Next.js and run `prisma generate && next build`.
5. Deploy.

---

*Designed and engineered by [Ahmad Aamir]*
