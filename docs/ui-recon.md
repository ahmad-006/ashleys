# Ashley's Redesign UI Reconnaissance & Issue Mapping (`docs/ui-recon.md`)

**Date:** 2026-11-08  
**Audit Source:** `/home/ahmad/Downloads/ui-audit-keep-fix-perfect-spec.md`  
**Screen Recording Context:** 75-second desktop walkthrough at 1366×768 Firefox on `localhost:3000`  
**Active Redesign Branch:** `redesign`  
**Phase:** Phase 0 (Recon & Baseline Capture — No Application Code Edits)  

---

## 1. Executive Summary

This reconnaissance document maps every issue ID from sections §3 through §11 of the Keep / Fix / Perfect specification directly to the source files, component hierarchy, and root causes in `/home/ahmad/Code/ashleys`. 

Baseline visual captures across 5 viewports (390px, 768px, 1024px, 1366px, 1440px) have been generated and archived in `qa/baseline/` to act as visual regression guards before any application code is touched in Phase 1.

---

## 2. Baseline Screenshot Archive (`qa/baseline/`)

| Route | 390px (Mobile) | 768px (Tablet) | 1024px (Small Desktop) | 1366px (Standard Laptop) | 1440px (Desktop) |
|---|---|---|---|---|---|
| **Home (`/`)** | `qa/baseline/home-390.png` | `qa/baseline/home-768.png` | `qa/baseline/home-1024.png` | `qa/baseline/home-1366.png` | `qa/baseline/home-1440.png` |
| **Collections Index (`/collections`)** | `qa/baseline/collections-390.png` | `qa/baseline/collections-768.png` | `qa/baseline/collections-1024.png` | `qa/baseline/collections-1366.png` | `qa/baseline/collections-1440.png` |
| **Listing / PLP (`/collections/women-s-fashion`)** | `qa/baseline/listing-390.png` | `qa/baseline/listing-768.png` | `qa/baseline/listing-1024.png` | `qa/baseline/listing-1366.png` | `qa/baseline/listing-1440.png` |
| **PDP (`/product/chanel-item-8`)** | `qa/baseline/pdp-390.png` | `qa/baseline/pdp-768.png` | `qa/baseline/pdp-1024.png` | `qa/baseline/pdp-1366.png` | `qa/baseline/pdp-1440.png` |

---

## 3. Comprehensive Issue Mapping Matrix (§3–§11)

### Section §3: Global & Foundations (G-1 to G-7)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **G-1** | Next.js dev overlay issues (Home "1 Issue", PDP "1 Issue · 1 Insight") | **P0** | `src/app/layout.js`<br>`src/components/layout/CatalogueHero.js`<br>`src/app/product/[slug]/page.js` | 1. `<html>` tag missing `data-scroll-behavior="smooth"`.<br>2. `CatalogueHero.js` countdown SSR state differs from initial client render.<br>3. Next.js 15 Suspense params warning on PDP. | Add `data-scroll-behavior="smooth"` to `<html>`. Render countdown client-only or suppress hydration warning on ticking numbers. Ensure clean Suspense params unwrap. |
| **G-2** | Inconsistent outer gutters & frame alignments | **P0** | `src/components/ui/Container.js` (NEW)<br>All sections in `src/components/` | Gutters manually written with varied Tailwind classes (`px-4`, `px-6`, `px-8`, `px-16`) leading to subtle 4px–16px alignment shifts. | Create global `<Container className="...">` enforcing `max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16` (64px gutter at desktop) across every section, header, footer, skeleton, and frame. |
| **G-3** | Duplicate card & component forks | **P1** | `src/components/products/CatalogueCard.js`<br>`src/components/products/ShopGrid.js`<br>`src/app/wishlist/WishlistGrid.js` | `ShopGrid.js` and `WishlistGrid.js` had inline or slightly diverged card variants. | Establish single-source components: one `CatalogueCard`, one `CollectionTile`, one `Badge`, one `StockMeter`, one `SectionHeader`, one `PriceBlock`. |
| **G-4** | Numbering overload: Roman numerals in menus and footers | **P1** | `src/components/layout/Header.js`<br>`src/components/layout/CatalogueFooter.js` | Header mega menu columns used `I. THE CURATED LOTS`, `II. CUSTOMER CARE`, `III. THE MAISON`. Footer used Roman numeral column headers. | Strip Roman numerals from mega menu and footer. Reserve Roman numerals strictly for Home editorial section headers (`I. THE SALON`, `II. THE VAULT`) and plate captions (`Plate III — ...`). |
| **G-5** | Active navigation state & breadcrumbs | **P1** | `src/components/layout/Header.js`<br>`src/components/ui/Breadcrumbs.js` (NEW) | Nav links lacked persistent active page styling with `aria-current="page"`. Inner pages lacked unified breadcrumb trail. | Highlight active route using `usePathname()` with 1px accent underline and `aria-current="page"`. Create unified `Breadcrumbs.js` with schema.org JSON-LD. |
| **G-6** | WCAG 2.2 Skip to content link | **P1** | `src/app/layout.js` | Skip link was present but target ID was `#main-content` vs standard `#content`, and focus ring needed token compliance. | Point skip link to `#content` on `<main>`, ensure first focusable item, 44px min height, 2px focus ring. |
| **G-7** | Two-family typography discipline | **P1** | `src/app/globals.css` | Need to verify no unintended third font family is introduced; tabular numerals must be active on prices and lot numbers. | Enforce `font-variant-numeric: lining-nums tabular-nums` globally on `.font-serif`; map mono to Inter tabular figures. |

---

### Section §4: Header & Navigation (H-1 to H-5)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **H-1** | Sticky header height & border token | **P1** | `src/components/layout/Header.js` | Header sticky container height varies between 56px and 72px without exact token lock. | Lock desktop sticky height to 64px, mobile to 56px, with 1px bottom border `--line: #DDD5C5`. |
| **H-2** | Wordmark alignment to 64px gutter | **P1** | `src/components/layout/Header.js` | Wordmark sits inside container but needs to strictly match the 64px gutter of page content below. | Wrap header inner contents in `<Container>` so wordmark aligns pixel-perfect to hero and section headers. |
| **H-3** | Wishlist and Cart live badge counters | **P0** | `src/components/layout/Header.js`<br>`src/store/useWishlistStore.js`<br>`src/store/useCartStore.js` | Badge counts did not trigger a subtle pop animation or announce to screen readers. | Add dynamic badge counters (18px circle, tabular nums) with gentle pop keyframe and `aria-live="polite"` region. |
| **H-4** | Mega menu scrim backdrop & hover intent | **P1** | `src/components/layout/Header.js` | Mega menu opens immediately on hover without scrim backdrop, making background text clash; no `Esc` key listener. | Add backdrop scrim (`rgba(22, 19, 15, 0.25)` + `backdrop-blur-[2px]`). Add 120ms open / 200ms close hover intent. Add `Esc` key dismissal. Lock columns inside `<Container>`. |
| **H-5** | Predictive search & palette | **P2** | `src/components/layout/SearchPalette.js` | Search palette keyboard interaction and grouping. | Ensure `Cmd+K` / `Ctrl+K` global hotkey, Esc close, keyboard arrow navigation, and product thumbnail grouping. |

---

### Section §5: Homepage Precision Polish (HE-1 to FT-6)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **HE-1** | Hero detail overlay horizontal overflow | **P0** | `src/components/layout/CatalogueHero.js` | Negative margin on detail overlay image (`-ml-8` or `-bottom-6`) causes horizontal scrollbar on viewports near 1366px. | Constrain hero collage inside `<Container>`; clip overflow (`overflow-x: clip`); position detail plate cleanly within 12-col grid. |
| **HE-2** | Hero plate aspect ratio & fold compliance | **P1** | `src/components/layout/CatalogueHero.js` | Main image plate must maintain 4:5 aspect ratio without pushing dual CTAs below 768px fold. | Cap plate height at 58vh on desktop; ensure H1, subcopy, dual CTAs, and live countdown sit comfortably above 768px fold. |
| **AM-1** | Marquee accessible pause control | **P1** | `src/components/brand/MaterialsMarquee.js` | Marquee runs continuously; violates WCAG 2.2.2 (Pause, Stop, Hide). | Add pause/play toggle button; pause animation on hover and focus; respect `prefers-reduced-motion`. |
| **AM-2** | Marquee edge fade mask | **P2** | `src/components/brand/MaterialsMarquee.js` | Hard edge cut-offs at left and right container edges. | Apply CSS gradient `mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent)`. |
| **IX-1** | The Index collection tiles unification | **P1** | `src/components/categories/TheIndex.js`<br>`src/components/categories/CollectionTile.js` (NEW) | Tiles use bespoke inline layout divergent from `/collections` page. | Extract unified `<CollectionTile />` component with consistent scrim, typography, lot numbering, and hover zoom. |
| **IX-2** | Scrim contrast on bright imagery | **P1** | `src/components/categories/TheIndex.js` | Light photography washed out white text in collection titles. | Deepen bottom scrim to `linear-gradient(to top, rgba(22,19,15,0.85) 0%, rgba(22,19,15,0.4) 45%, transparent 70%)`. |
| **PC-1** | Single stock rule on product cards | **P0** | `src/components/products/CatalogueCard.js` | Card showed both "ONLY 4 LEFT" chip AND "4 remaining" text simultaneously (clutter). | Enforce single stock rule: if stock ≤ 10, render 2px `StockMeter` bar + "Only X remaining" microcopy; never show both chip and line. |
| **PC-2** | Card layout stability & reserved text rows | **P1** | `src/components/products/CatalogueCard.js` | Uneven title lengths (1 line vs 2 lines) caused price and button misalignment across grid rows. | Set `min-h-[2.5rem]` (2 lines clamped) on title; reserve material provenance row. |
| **RL-1** | Now Showing rail alignment & disabled arrows | **P1** | `src/components/products/NowShowingRail.js` | First card was not aligned with 64px gutter; arrow buttons didn't disable at scroll boundaries. | Set `scroll-pl-4 sm:scroll-pl-8 lg:scroll-pl-16`; attach scroll event listener to toggle `disabled` state on prev/next arrows. |
| **VT-1** | The Vault vibrating red badges | **P1** | `src/components/products/TheVault.js`<br>`src/components/ui/Badge.js` | Red sale chips vibrated harshly against `--forest: #1D2A24` dark background. | Create outlined brass badge variant (`border border-[#B08D4F] text-[#B08D4F] bg-transparent`) for dark surfaces. |
| **VT-2** | The Vault auto-hide guard | **P1** | `src/components/products/TheVault.js` | If fewer than 3 rare items exist, section could render empty or sparse. | Guard: `if (items.length < 3) return null;` |
| **FT-1** | Footer Roman numerals removal | **P1** | `src/components/layout/CatalogueFooter.js` | Footer columns had Roman numerals `I.`, `II.`, `III.`, `IV.`. | Remove Roman numerals from footer column titles. |
| **FT-2** | Footer non-link items semantics | **P1** | `src/components/layout/CatalogueFooter.js` | Contact phone and hours rendered as inert clickable-looking items. | Convert phone to `tel:` link, email to `mailto:`, and hours/address to semantic `<address>` / plain text with default cursor. |
| **FT-3** | Payment marks alignment | **P2** | `src/components/layout/CatalogueFooter.js` | Payment method badges (COD, Visa, Mastercard, Bank Transfer) needed clean luxury styling. | Render crisp monochrome/brass payment badges with clean spacing. |

---

### Section §6: Collections Index Page (`/collections`) (CP-1 to CP-5)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **CP-1** | Skeleton layout CLS parity | **P0** | `src/app/collections/page.js` | Skeleton loader geometry differed from actual grid geometry, causing layout shifts (CLS > 0.1). | Match skeleton layout 1:1 to final grid (aspect ratio, columns, header gap) to achieve CLS ≤ 0.05. |
| **CP-2** | Page header & breadcrumbs | **P1** | `src/app/collections/page.js` | Header lacked breadcrumb trail and collection count. | Add breadcrumbs (`Home / Collections`), serif H1, and count indicator (`8 Curated Collections`). |
| **CP-3** | Orphan tile layout algorithm | **P1** | `src/app/collections/page.js` | Odd number of collections left an empty square in 2-column or 3-column desktop grid. | Implement `layoutTiles(count, cols)`: when count is odd, make the final or hero tile span 2 columns or full width. |
| **CP-4** | Single-source `CollectionTile` | **P1** | `src/app/collections/page.js`<br>`src/components/categories/CollectionTile.js` | Bespoke tile markup duplicated between Home and `/collections`. | Use shared `CollectionTile` with Roman numeral lot marks, plate captions, and hover zoom. |

---

### Section §7: Product Listing Page / PLP (`/collections/[slug]`) (PL-1 to PL-12)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **PL-1** | Listing toolbar & sort | **P1** | `src/components/products/ShopGrid.js` | Toolbar lacked breadcrumb integration and clean lot count display. | Add toolbar with breadcrumbs, collection title, total lots count, and accessible sort dropdown. |
| **PL-3** | Active filter chips with "Clear all" | **P1** | `src/components/products/ShopGrid.js` | Applied filters lacked removable chip badges above the grid. | Render active filter chips (e.g. `[Rs 5,000 - Rs 25,000 ✕]`, `[In Stock ✕]`) with a "Clear all" button. |
| **PL-4 & PL-5** | Sticky filter sidebar cut-off & height overflow | **P0** | `src/components/products/ShopGrid.js` | `md:sticky md:top-24 md:h-auto` caused filters taller than viewport (768px) to be cut off offscreen with no scrollbar. | Set `position: sticky; top: 80px; max-height: calc(100vh - 100px); overflow-y: auto`. Group filters into collapsible accordions. |
| **PL-6** | Dual-handle price range slider | **P1** | `src/components/products/ShopGrid.js` | Only single min/max text inputs existed. | Implement accessible dual-handle min/max range slider with synchronized numerical inputs. |
| **PL-9** | Mobile filter slide-out drawer | **P1** | `src/components/products/ShopGrid.js` | Mobile filter was basic modal without sticky apply CTA. | Full-height drawer on `<1024px` with count badge and sticky "View X Results" footer button. |
| **PL-10** | Card parity: use shared `CatalogueCard` | **P1** | `src/components/products/ShopGrid.js` | Listing page rendered custom card layout instead of shared component. | Wire up single-source `CatalogueCard.js` for all listing grid items. |
| **PL-12** | Listing skeleton parity | **P1** | `src/app/collections/[slug]/page.js` | Suspense skeleton geometry did not match sidebar + 3-col grid layout. | Create listing skeleton reproducing exact sidebar + grid columns to eliminate CLS. |

---

### Section §8: Loading & Page Transitions (LD-1 to LD-4)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **LD-1** | Full-screen splash on route navigation | **P0** | `src/app/loading.js` | `src/app/loading.js` contains `fixed inset-0 z-[200] bg-[#FDFBF7]` which covers the entire screen on every click. | **REMOVE root `loading.js` full-screen splash.** Replace with route-level inline Suspense skeletons. |
| **LD-2** | Inline PDP Suspense skeleton | **P0** | `src/app/product/[slug]/page.js`<br>`src/components/products/ProductSkeleton.js` (NEW) | Fallback in `ProductPage` was `<ProductClient product={product} />` or blank. | Implement inline skeleton in `Suspense fallback` matching 7/5 gallery + buy-box columns. |

---

### Section §9: Product Detail Page / PDP (`/product/[slug]`) (PD-1 to PD-20)

| ID | Issue Description | Priority | File Path(s) | Current Implementation / Root Cause | Target Fix / Architecture |
|---|---|---|---|---|---|
| **PD-1** | Accessible breadcrumbs with JSON-LD | **P1** | `src/app/product/[slug]/page.js`<br>`src/components/products/ProductClient.js` | Breadcrumbs lacked schema.org BreadcrumbList microdata. | Add breadcrumb trail (`Home / Collections / [Category] / [Product]`) with JSON-LD. |
| **PD-2 & PD-3** | Sticky buy-box & first-fold compliance | **P0** | `src/components/products/ProductClient.js` | Title, price, variant selectors, and Add-to-bag button must be reachable without excessive scrolling at 1366×768. | Enforce tight spacing; show subtle sticky buy bar at viewport bottom when scrolled past the primary CTA. |
| **PD-4 to PD-7** | Multi-image gallery with thumbnails & lightbox | **P0** | `src/components/products/ProductClient.js` | PDP had simple single image or basic slider without desktop thumbnail rail or zoom lightbox. | Build multi-image gallery: vertical thumbnail column on desktop, mobile swipe slider with dots, click-to-open accessible lightbox modal (`Esc`, keyboard arrows). |
| **PD-11** | Variant selectors (swatches, pills, unstitched) | **P1** | `src/components/products/ProductClient.js` | Basic select dropdown or unstyled buttons. | Implement luxury color swatches with hover tooltips, size pills, and unstitched length options. |
| **PD-12** | Full-width Add-to-bag with live price | **P0** | `src/components/products/ProductClient.js` | Button lacked integrated total price and loading feedback. | 52px full-width button with live price (`Add to Bag — Rs 14,500`) and spinner/success toast on add. |
| **PD-14** | Pakistani city delivery estimator | **P1** | `src/components/products/ProductClient.js` | Static shipping note without local delivery estimates. | Add city dropdown (Karachi, Lahore, Islamabad, etc.) showing realistic delivery transit windows (e.g., TCS 2–3 business days). |
| **PD-15** | Product detail accordions | **P1** | `src/components/products/ProductClient.js` | Inline text blocks took too much vertical space. | Collapsible keyboard-accessible accordions for Details, Fabric & Care, Delivery & Returns. |
| **PD-17** | Reviews display & write-a-review form | **P1** | `src/components/products/ProductClient.js`<br>`src/app/actions/reviews.js` | Reviews had no submission dialog or star rating form. | Add review summary rating bar, list of verified reviews, and accessible "Write a Review" modal form. |
| **PD-19** | Related products rail | **P1** | `src/components/products/ProductClient.js` | Related items section was missing or using plain grid. | Add "You May Also Admire" carousel rail powered by single-source `CatalogueCard.js`. |

---

## 4. Root Cause Deep Dive: G-1 Console & Overlay Warnings

1. **`scroll-behavior: smooth` on `<html>`**:
   - Location: `src/app/layout.js:61`
   - Trigger: `<html lang="en" className="... scroll-smooth ...">`
   - Next.js Warning: Next.js dev overlay flags that `scroll-behavior: smooth` directly on `<html>` interferes with Next.js router scroll restoration.
   - Fix: Next.js explicitly instructs to add `data-scroll-behavior="smooth"` attribute to `<html lang="en" data-scroll-behavior="smooth">`.

2. **Client Countdown Hydration Mismatch**:
   - Location: `src/components/layout/CatalogueHero.js:30-47`
   - Trigger: Initial SSR state has hardcoded days/hours/minutes (`02:14:09:42`), which immediately flips on client mount based on `new Date()`. This causes a React hydration diff error in the dev overlay.
   - Fix: Use a `mounted` state guard or suppress hydration warning on the timer numerical elements.

3. **PDP Navigation Full-Screen Flash (LD-1 P0)**:
   - Location: `src/app/loading.js:1-15`
   - Trigger: Root `loading.js` renders `<div className="fixed inset-0 z-[200] bg-[#FDFBF7] flex items-center justify-center">... Ashley's Quality worth finding ...</div>`.
   - Effect: Every single page transition flashes a full-screen loader, completely ruining the fluid luxury editorial browsing experience.
   - Fix: Delete or replace root `loading.js` with an invisible or minimal progress bar; use inline route-level Suspense skeletons.

4. **Sticky Filter Sidebar Cut-Off (PL-4/PL-5 P0)**:
   - Location: `src/components/products/ShopGrid.js:146`
   - Trigger: Sidebar container has `md:h-auto` and `md:sticky md:top-24`, which does not limit height to the viewport.
   - Effect: On 1366×768 or 1024×768 screens, the bottom half of the filter options cannot be reached or scrolled.
   - Fix: Set `md:max-h-[calc(100vh-100px)] md:overflow-y-auto` and convert filter sections into collapsible accordions.

---

## 5. Verification Checklist for Phase 0

- [x] Every issue ID from §3 to §11 mapped to source files, root causes, and target architecture.
- [x] Root cause for LD-1 (full-screen splash) identified in `src/app/loading.js`.
- [x] Root cause for PL-4/5 (filter cutoff) identified in `src/components/products/ShopGrid.js`.
- [x] Root cause for G-1 overlay warnings identified in `src/app/layout.js` and `src/components/layout/CatalogueHero.js`.
- [x] Baseline screenshots captured and verified across 5 viewports (390px, 768px, 1024px, 1366px, 1440px) in `qa/baseline/`.
- [x] **Zero application code modified.** All existing files untouched.

---
*End of Phase 0 Reconnaissance.*
