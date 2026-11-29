# InventoryPlus Pricing Portal

A modern, responsive React + TypeScript application for managing and displaying dynamic pricing with regional detection. Built with Vite for optimal performance and designed for seamless integration into WordPress Divi Builder.

## 🎯 Project Overview

**Purpose:** Modern replacement for the legacy pricing page at `inventoryplus.in/price`

**Key Features:**
- ✅ Live API-driven pricing with fallback support
- ✅ Multi-currency support (INR & USD)
- ✅ Automatic regional detection (timezone, locale, IP-based)
- ✅ Responsive design with mobile optimization
- ✅ Interactive plan comparison matrix
- ✅ Detailed plan features page with routing
- ✅ Touch-device detection for better UX
- ✅ 30-day caching with cache bursting for performance
- ✅ Type-safe with TypeScript & ESLint

---

## 📦 Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| **React** | ^18.3.1 | UI framework |
| **Vite** | ^5.4.10 | Build tool & dev server |
| **TypeScript** | ~5.6.2 | Type safety |
| **React Router** | ^7.14.2 | Client-side routing |
| **Lucide React** | ^1.14.0 | Icon library |
| **ESLint** | ^9.13.0 | Code linting |

---

## 📁 Project Structure

```
src/
├── App.tsx                          # Main app with routing (HashRouter)
├── App.css                          # Global styles
├── main.tsx                         # Entry point
├── index.css                        # Base CSS
├── PricingTable.tsx                 # Main pricing component (plans + matrix)
├── PlanDetailsPage.tsx              # Individual plan details page
├── vite-env.d.ts                    # Vite environment types
├── data/
│   └── featuresData.ts              # Master feature definitions & derived data
├── hooks/
│   ├── usePricing.ts                # Pricing API & regional detection logic
│   └── usePlanFeatures.ts           # Derived plans, matrix, and features
└── utils/
    └── regionDetection.ts           # Country detection utilities
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
```
Starts Vite dev server at `http://localhost:5173`

### Build for Production
```bash
npm run build
```
Generates optimized `dist/` folder with fixed filenames for deployment

### Code Quality
```bash
npm run lint          # Check code with ESLint
npm run preview       # Preview production build locally
```

---

## 🌍 Regional Detection Strategy

The app automatically detects user region for pricing:

1. **Timezone-based** (IANA timezone → country mapping)
2. **Locale-based** (browser language settings)
3. **IP-based** (fallback via independent IP lookup)

Supports 50+ countries across Asia, Middle East, Africa, Americas, and Europe.

---

## 💰 Pricing API Integration

### API Endpoint
```
https://services.inventoryplus.in/get-pricing.php
```

### Response Format
```json
{
  "status": "success",
  "country": "India",
  "currency": "INR",
  "data": [
    { "plan_type": 1, "amount": 500, "currencycode": "INR" },
    { "plan_type": 2, "amount": 1000, "currencycode": "INR" },
    { "plan_type": 3, "amount": 2000, "currencycode": "INR" }
  ]
}
```

### Caching & Cache Bursting
- **Cache Key:** `pricing_cache_v1` (versioned for cache bursting)
- **Storage:** Browser cookies
- **TTL:** 30 days
- **Cache Bursting:** Change version in `CACHE_KEY` (e.g., `pricing_cache_v2`) to invalidate all cached data
- **Fallback:** Hardcoded pricing for INR/USD if API fails

#### How Cache Bursting Works
When you need to force users to reload pricing data:
1. Update `CACHE_KEY` in [src/hooks/usePricing.ts](src/hooks/usePricing.ts) from `pricing_cache_v1` → `pricing_cache_v2`
2. Build and deploy
3. All users automatically fetch fresh pricing (old cache is ignored)
4. No manual user cache clearing required

**Example:**
```typescript
// Before: const CACHE_KEY = 'pricing_cache_v1';
// After:  const CACHE_KEY = 'pricing_cache_v2';
```

---

## 📊 Plans & Features

### Three-Tier Pricing
- **Basic** (Plan 1)
- **Advanced** (Plan 2)
- **Premium** (Plan 3)

### Master Data Source
All plan features are defined in [src/data/featuresData.ts](src/data/featuresData.ts) with:
- **Matrix view** (comparison across all plans)
- **Card view** (highlights in individual plan cards)
- **Details view** (full feature list on dedicated page)
- Currency-specific features (INR-only features supported)

---

## 🛣️ Routing

The app uses **HashRouter** for client-side routing:

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | PricingTable | Main pricing display |
| `/buy/:planId` | PlanDetailsPage | Plan details & purchase prep |

---

## 🎨 UI Components

### PricingTable.tsx
- Billing cycle toggle (Yearly/Lifetime)
- Plan cards with feature highlights
- Comparison matrix modal
- Watermark feature modal
- Tooltip support (mouse & touch)
- Touch device optimization

### PlanDetailsPage.tsx
- Individual plan details
- Full feature list
- Plan-specific information
- Navigation back to pricing

---

## 📤 Deployment to Subdomain

### Prerequisites
- cPanel access to hosting
- FTP or File Manager access

### Setup Steps

#### 1. Create Subdomain (One-time)
1. Login to cPanel
2. Go to **Addon Domains** or **Subdomains**
3. Create subdomain `pricing.inventoryplus.in` → `public_html/pricing`

#### 2. Build & Upload
```bash
npm run build
```

Upload `dist/` contents to `pricing.inventoryplus.in/`:
```
pricing.inventoryplus.in/
├── index.html
├── assets/
│   ├── index.js (fixed filename)
│   ├── index.css (fixed filename)
│   └── [chunked assets]
```

#### 3. Configure CORS (Optional)
Create `.htaccess` at `pricing.inventoryplus.in/`:
```apache
<IfModule mod_headers.c>
  Header set Access-Control-Allow-Origin "https://inventoryplus.in"
  Header set Access-Control-Allow-Methods "GET, POST, OPTIONS, HEAD"
  Header set Access-Control-Allow-Headers "Content-Type, Authorization"
  Header set Access-Control-Max-Age "86400"
</IfModule>
```

---

## 🔗 WordPress Divi Integration

The app is designed for seamless embedding in Divi Builder.

### Embed Code
Add this to a **Code Module** in Divi (stays the same across builds):

```html
<div data-pricing-app style="width: 100%; min-height: 800px; background: #ffffff; border-radius: 12px; padding: 0px; box-sizing: border-box;">
  <div id="pricing-root"></div>
</div>

<!-- Load CSS -->
<link rel="stylesheet" crossorigin href="https://pricing.inventoryplus.in/assets/index.css">

<!-- Load JS (module) -->
<script type="module" crossorigin src="https://pricing.inventoryplus.in/assets/index.js"></script>
```

### Why This Works
- Fixed asset filenames (`index.js`, `index.css`) configured in [vite.config.ts](vite.config.ts)
- No hash changes per build = no Divi updates needed
- CORS headers allow cross-domain loading
- HashRouter works in iframes & embeds

---

## 📝 Development Workflow

### Adding New Features

1. **Update Master Data** → [src/data/featuresData.ts](src/data/featuresData.ts)
2. **Run Dev Server** → `npm run dev`
3. **Test Changes** → Browser at `http://localhost:5173`
5. **Build** → `npm run build`
6. **Deploy** → Upload `dist/` to server

### Updating Pricing

- **Manual Edit:** Update fallback prices in [src/hooks/usePricing.ts](src/hooks/usePricing.ts)
- **API Updates:** Pricing backend automatically reflected (30-day cache)
- **Force Cache Clear:** Increment cache version in `CACHE_KEY` to invalidate all cached pricing data globally
- **Natural Expiry:** Cache expires after 30 days if not manually invalidated

---

## 🧪 Testing Checklist

- [ ] Pricing loads correctly (check console for API/fallback)
- [ ] Regional detection works (check currency, country)
- [ ] Plan cards display all features
- [ ] Matrix modal opens/closes
- [ ] Routing works (`/buy/2` loads plan details)
- [ ] Touch tooltips work on mobile
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] No console errors
- [ ] Production build works locally (`npm run preview`)

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Pricing not loading | Check API endpoint in [usePricing.ts](src/hooks/usePricing.ts), verify fallback pricing |
| Wrong currency detected | Check regional detection logic in [regionDetection.ts](src/utils/regionDetection.ts) |
| Styles not loading | Verify CSS file deployed to `assets/index.css` |
| Routing not working | Check that Divi embed uses `<script type="module">` tag |
| Touch tooltips stuck | Confirm touch device detection in [PricingTable.tsx](src/PricingTable.tsx#L31-L40) |

---

## 📚 Configuration Files

| File | Purpose |
|------|---------|
| [vite.config.ts](vite.config.ts) | Build config with fixed asset names |
| [tsconfig.json](tsconfig.json) | TypeScript compiler settings |
| [tsconfig.app.json](tsconfig.app.json) | App-specific TS settings |
| [tsconfig.node.json](tsconfig.node.json) | Node environment TS settings |
| [eslint.config.js](eslint.config.js) | ESLint rules for code quality |
| [package.json](package.json) | Dependencies and scripts |

---

## 📝 Recent Updates

### Latest Changes
- ✅ Fixed asset filenames for consistent Divi embedding
- ✅ Implemented region detection with timezone, locale, and IP fallback
- ✅ Added 1-day cache for pricing API
- ✅ Support for INR-only features
- ✅ Touch device optimization for mobile tooltips
- ✅ Feature matrix comparison modal
- ✅ Plan details routing with `/buy/:planId`
- ✅ TypeScript strict mode enabled
- ✅ ESLint configured for code quality

---

## 📞 Support & Maintenance

For updates or issues, follow the standard workflow:

```bash
# 1. Make code changes
# 2. Test locally
npm run dev

# 3. Build for production (generates fixed filenames)
npm run build

# 4. Upload dist/ to pricing.inventoryplus.in/
# 5. Clear cache and hard-refresh (Ctrl+Shift+R)
```

---

## 🎨 Customization Guide

### Update Styling
- Global styles: [src/index.css](src/index.css)
- App styles: [src/App.css](src/App.css)
- Change colors, spacing, or fonts here

### Modify Features
- Master data: [src/data/featuresData.ts](src/data/featuresData.ts)
- All updates automatically propagate to matrix and card views
- Add `inrOnly: true` for currency-specific features

### Update Pricing Amounts
- Fallback pricing: [src/hooks/usePricing.ts](src/hooks/usePricing.ts) → `getFallbackPricing()`
- Live API pricing: Managed by `services.inventoryplus.in/get-pricing.php`

### Customize Routes
- Add new routes in [src/App.tsx](src/App.tsx)
- Modify HashRouter configuration as needed

---

## 🎯 Performance Tips

- **Code Splitting:** Vite automatically chunks large modules
- **Lazy Loading:** Route components loaded on demand via React Router
- **Caching:** 30-day cookie-based cache with versioning for cache bursting
- **Minification:** Production builds are minified & optimized
- **Gzip:** ~110 KB compressed (from ~350 KB raw)

---

## 📋 Common Tasks

| Task | Command/Location |
|------|------------------|
| Start development | `npm run dev` |
| Build production | `npm run build` |
| Check code quality | `npm run lint` |
| Clear pricing cache | localStorage.removeItem('pricing_cache') |
| Test production build | `npm run preview` |
| Update features | [src/data/featuresData.ts](src/data/featuresData.ts) |
| Change fallback pricing | [src/hooks/usePricing.ts](src/hooks/usePricing.ts) |

---

## ⚡ Performance Metrics

- **Initial Load:** ~2-3 seconds (with assets)
- **API Response:** ~500-800ms (services.inventoryplus.in)
- **Build Size:** ~350 KB (minified), ~110 KB (gzipped)
- **Cache TTL:** 1 day (localStorage)

---

## 📌 Important Notes

✅ **Fixed Asset Filenames**
- Vite configured to output `index.js` and `index.css` (no hash)
- Enables one-time Divi code setup
- Updated automatically per build

✅ **HashRouter**
- Client-side routing works in iframes & embeds
- No server-side routing required

✅ **Multi-Currency**
- Auto-detected via regional detection
- Supports INR & USD with extensibility
- Currency-specific features supported

✅ **Type Safety**
- Full TypeScript support
- ESLint enforces code quality
- No runtime type errors

---

## 📞 Need Help?

Refer to the files mentioned in this README or check:
- Browser DevTools Console (F12) for runtime errors
- Network tab for API calls to `services.inventoryplus.in`
- Application tab → localStorage for cache inspection

---

**Last Updated:** May 2026  
**Version:** 1.0.0  
**Status:** Production Ready ✅
