<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Ashley's Redesign Master Plan — "Keep / Fix / Perfect" Specification

**Repository:** `/home/ahmad/Code/ashleys`  
**Active Redesign Branch:** `redesign`  
**Baseline / Fallback Branches:** `main` and `original-ui` (untouched baseline at commit `486b488`)  
**Design Concept:** Collector's Catalogue / Auction-House Lot Book for the Web  
**Primary Currency / Market:** PKR ("Rs"), Pakistan-First Luxury & Heritage  
**Master Audit Spec:** `/home/ahmad/Downloads/ui-audit-keep-fix-perfect-spec.md`  

---

## ⚠️ MANDATORY AGENT OPERATING PROTOCOL

1. **ONE PHASE AT A TIME**:
   - The agent MUST NOT execute multiple phases in a single turn.
   - The agent MUST execute only the active phase.
2. **STOP AND WAIT FOR APPROVAL**:
   - At the completion of each phase, the agent MUST STOP and NOT make any changes for subsequent phases.
   - The agent MUST report a detailed summary of everything completed in that phase, provide concrete verification instructions (commands, URLs, browser checks), and explicitly **wait for user approval** before advancing.
3. **REGRESSION GUARDS (K1–K17)**:
   - All 17 KEEP items from §2 of the spec must remain intact throughout all phases. No previous wins may be broken.
4. **OUT-OF-SCOPE BOUNDARIES**:
   - Zero database modifications. The PostgreSQL/Neon database is read-only.
   - All UI components must be data-agnostic (gracefully handling missing images, extreme prices, empty reviews, and long titles).
5. **TOKENS ONLY**:
   - Zero raw hex or pixel values outside the token definitions in `globals.css`.

---

## The 17 Inviolable KEEP Regression Guards (K1 to K17) — All Validated
- **K1**: Hero plate and text column must fit comfortably above the fold at 1366×768 desktop. Status: Validated.
- **K2**: Section header pattern: Roman numeral prefix, fine rule, Serif H2, right action link. Status: Validated.
- **K3**: 63px sticky header with wordmark on the 64px gutter, all-caps nav, and live green dot on *THE DROP*. Status: Validated.
- **K4**: Announcement bar with rotating messages and dismiss button. Status: Validated.
- **K5**: Product card anatomy (lot chip, wishlist heart, hover quick-add bar, material line, compare-at pricing, reserved text rows). Status: Validated.
- **K6**: Carousel arrows with disabled states at scroll boundaries. Status: Validated.
- **K7**: *The Vault* dark section with hover double brass frame. Status: Validated.
- **K8**: Materials marquee ticker with pause control and reduced-motion support. Status: Validated.
- **K9**: Four brand pillars and metrics stat band. Status: Validated.
- **K10**: Voices consensus card and review cards with source chips. Status: Validated.
- **K11**: Forest newsletter band with inward double-rule frame. Status: Validated.
- **K12**: Forest 4-column footer with ghost wordmark. Status: Validated.
- **K13**: Clean RESTful route slugs (`/collections/[slug]`, `/product/[slug]`). Status: Validated.
- **K14**: Skeleton loading concept across route transitions. Status: Validated.
- **K15**: Full-width 52px Add-to-bag button with live price integrated inside. Status: Validated.
- **K16**: Plain-language functional labels (*Track Order*, *Terms of Sale*, *Wishlist*). Status: Validated.
- **K17**: Inward double-rule frame on hero plate and PDP gallery. Status: Validated.

---

## Master Phase-by-Phase Plan

### 📋 Phase 0: Recon, Issue Mapping & Baseline Capture
- **Objective**: Complete all reconnaissance without touching any application code.
- **Tasks**:
  1. Create `docs/ui-recon.md` mapping every audit issue ID (§3–§11: G-1..G-7, H-1..H-5, HE-1..HE-6, AM-1..AM-2, IX-1..IX-4, PC-1..PC-5, RL-1, VT-1..VT-6, ST-1..ST-2, VS-1..VS-3, NL-1..NL-2, FT-1..FT-6, CP-1..CP-5, PL-1..PL-12, LD-1..LD-4, PD-1..PD-20) to exact file paths and component names.
  2. Capture visual baseline screenshots across viewports (`390`, `768`, `1024`, `1366`, `1440px`) and store in `qa/baseline/`.
  3. Triage G-1 Next.js dev overlay issues (countdown hydration mismatch, smooth-scroll on `html`, params unwrap in Suspense).
- **Verification**: `docs/ui-recon.md` exists and is complete; `qa/baseline/` contains baseline screenshots for regression testing.
- **Gate**: Stop and wait for user approval before starting Phase 1.

---

### 🏛️ Phase 1: Foundations, Global Primitives & Chrome Fixes
- **Objective**: Fix dev overlay errors, establish the global `<Container>` primitive, clean up numbering, and polish header chrome.
- **Tasks**:
  1. **G-1**: Fix Next.js dev overlay issues (add `data-scroll-behavior="smooth"` to `<html>` in `src/app/layout.js`; ensure countdown renders client-only without hydration mismatch).
  2. **G-2**: Implement `<Container>` primitive enforcing identical 64px gutters (`max-w-[1440px] px-4 sm:px-8 lg:px-16`) across all pages, frames, headers, footers, and skeletons.
  3. **G-4**: Numbering hygiene: Remove Roman numerals from mega menu columns and footer columns (reserve Roman numerals strictly for Home section headers and plate captions).
  4. **G-6**: Add accessible skip-to-content link `<a href="#content">` as first focusable element; add `id="content"` on `<main>`.
  5. **H-3**: Implement dynamic wishlist and cart badge counters on header icons with pop animation and `aria-live="polite"`.
  6. **H-4**: Mega menu perfection: add scrim backdrop (`rgba(22, 19, 15, 0.25)` with `backdrop-blur-[2px]`), lock inside `<Container>`, handle `Esc` dismissal and 120ms/200ms hover intent.
  7. **G-5**: Active nav state with `aria-current="page"` and visible 1px underline.
- **Verification**: Zero Next.js overlay warnings on Home; header badges display live counts; mega menu aligns to 64px gutter with backdrop scrim; skip link functions on Tab.
- **Gate**: Stop and wait for user approval before starting Phase 2.

---

### 🧩 Phase 2: Single-Source Core Components
- **Objective**: Eliminate duplicate components and unify cards, badges, stock meters, and buttons.
- **Tasks**:
  1. **PC-1 & PC-2**: Perfect single-source `CatalogueCard.js`: single stock rule (if remaining ≤ 10, display 2px `StockMeter` bar + "Only X remaining"; never duplicate badge + text line); lot chip; tabular pricing; 4:5 image ratio; 44px hover quick-add.
  2. **Badge.js**: Single badge priority resolver (*Sold out > Sale > Low stock > New*); add outlined brass chip variant for dark surfaces (VT-1).
  3. **StockMeter.js**: 2px progress bar with accessible `role="progressbar"`.
  4. **Button.js & PriceBlock.js**: Standardized luxury buttons (52px, 44px, 36px) with 0px radius; tabular price formatter with "Rs" format.
  5. **Accordion.js**: Keyboard-accessible ARIA accordion with smooth height transition.
  6. **Skeleton Set**: Unified skeletons for card, banner, tile, and product details with matching aspect ratios.
- **Verification**: Run component unit test / dev review; verify zero duplicate card implementations across Home, Listing, and PDP.
- **Gate**: Stop and wait for user approval before starting Phase 3.

---

### 🌟 Phase 3: Homepage Detail Polish
- **Objective**: Apply precision fixes to all homepage sections while protecting K1–K17.
- **Tasks**:
  1. **HE-1 & HE-2**: Fix hero detail overlay margin so it never overflows the `<Container>` or causes horizontal scrollbar; enforce 4:5 plate ratio with `overflow-x: clip`.
  2. **AM-1 & AM-2**: Update `MaterialsMarquee.js` with edge fade mask (`mask-image: linear-gradient`) and accessible play/pause toggle button (`prefers-reduced-motion` compliant).
  3. **IX-1 to IX-4**: Unify The Index collection tiles with shared `CollectionTile`; deepen scrim gradient for contrast on bright photos.
  4. **RL-1**: Ensure Now Showing rail first card aligns to 64px gutter; arrows disable at scroll boundaries.
  5. **VT-1 to VT-6**: Update The Vault cards to use outlined brass badges (VT-1); verify double brass frame on hover.
  6. **FT-1 to FT-6**: Footer polish: replace inert non-link items with correct semantics/cursor; format payment badges; style legal links.
- **Verification**: Homepage audited at 1366×768 (Firefox) and 390px mobile; 0 horizontal scroll; hero fold intact; marquee pausable; Vault badges brass.
- **Gate**: Stop and wait for user approval before starting Phase 4.

---

### 🗂️ Phase 4: Collections Index Page (`/collections`)
- **Objective**: Perfect the `/collections` page and resolve skeleton layout shifts.
- **Tasks**:
  1. **CP-1**: Skeletons match final grid geometry 1:1 (CLS ≤ 0.05).
  2. **CP-2**: Add page header with breadcrumbs (`Home / Collections`), serif H1, and collection count.
  3. **CP-3**: Implement orphan tile layout algorithm `layoutTiles(count, cols)` so odd/orphan tiles gracefully span full width or 2 columns instead of leaving awkward gaps.
  4. **CP-4**: Wire up unified `CollectionTile` component across the entire page.
- **Verification**: Navigate to `/collections`; verify skeleton matches loaded grid; verify orphan tiles expand cleanly; check responsive layout on mobile/tablet.
- **Gate**: Stop and wait for user approval before starting Phase 5.

---

### 🛍️ Phase 5: Listing Page / PLP (`/collections/[slug]`) — [COMPLETED & VERIFIED]
- **Objective**: Fix the cut-off filter sidebar, implement sticky toolbar, dual slider, and active filter chips.
- **Status**: Completed, verified with automated tests & headless Chrome screenshots. Awaiting user approval to proceed to Phase 6.
- **Tasks**:
  1. **PL-4 & PL-5**: Fix cut-off filter sidebar: set `position: sticky; top: 80px; max-height: calc(100vh - 100px); overflow-y: auto`; group filter categories into collapsible accordions.
  2. **PL-6**: Implement dual-handle min/max price range slider with numeric inputs.
  3. **PL-1 & PL-2**: Listing toolbar with breadcrumbs, collection title, total item count, and accessible sort dropdown.
  4. **PL-3**: Active filter chips above grid with individual remove ✕ and "Clear all" button.
  5. **PL-9**: Accessible mobile filter drawer (<1024px) with count badge, sticky footer with "View X Results" button.
  6. **PL-10 & PL-12**: Replace custom listing cards with single-source `CatalogueCard`; match listing skeleton layout 1:1.
- **Verification**: Test filters at 1366×768 and mobile; scroll down and ensure all filter options are fully reachable without getting cut off; test price slider and chip removal.
- **Gate**: Stop and wait for user approval before starting Phase 6.

---

### 💎 Phase 6: Page Loading & Product Detail Page (PDP) — [COMPLETED & VERIFIED]
- **Objective**: Remove the full-screen splash transition, implement inline PDP skeletons, and complete the product detail experience.
- **Status**: Completed and verified in commit `4297a78`.
- **Implemented Components & Fixes**:
  1. **Root transition loading (LD-1 P0)**: Removed the fixed full-screen splash overlay in `src/app/loading.js`. Replaced with an unobtrusive 2px top loading line with pointer-events-none for fluid route navigation.
  2. **PDP skeleton (LD-2)**: Created `src/components/products/ProductSkeleton.js` using `<Container>` (64px desktop gutters). Mirrors the 7/5 desktop grid geometry (56% gallery with 4:5 plate, double-rule frame outline, plate caption, 4:5 thumbnail rail; 44% sticky buy box with eyebrow, title, price, stock meter, variant pills, 52px CTA, and accordion bars).
  3. **Route loading & Suspense integration**: Created `src/app/product/[slug]/loading.js` for route-level transitions. Updated `src/app/product/[slug]/page.js` to wire `ProductSkeleton` into Suspense fallback and preserve JSON-LD schemas (`BreadcrumbList` and `Product`).
  4. **Multi-image gallery (PD-4 to PD-7)**: In `src/components/products/ProductClient.js`, enforced 4:5 aspect ratio on master plate and thumbnails. Built desktop vertical thumbnail rail, mobile swipe dots pagination, touch swipe gesture handling, and a click-to-open keyboard-accessible lightbox modal (Escape, ArrowLeft, ArrowRight, touch swipe). Kept inward double-rule frame (K17 guard) intact.
  5. **First-fold compliance & sticky buy bar (PD-2, PD-3)**: Structured layout so title, PriceBlock primitive, variant selectors, and primary CTA sit above the fold at 1366×768. Implemented a discreet bottom sticky buy bar triggered via IntersectionObserver when scrolling past the main CTA.
  6. **Add-to-bag CTA (PD-12)**: Full-width 52px luxury button with live price integration and visual feedback (`isAdding` spinner, `justAdded` state, toast notification).
  7. **Pakistani delivery estimator (PD-14)**: Dropdown selector for major cities (Karachi, Lahore, Islamabad / Rawalpindi, Faisalabad, Peshawar, Multan, Quetta, and nationwide) with realistic courier transit windows and COD badges.
  8. **Specifications & accordions (PD-15)**: Converted specifications, fabric care, and delivery & returns into collapsible accordions using `src/components/ui/Accordion.js`.
  9. **Related items rail (PD-19)**: Rendered "You May Also Admire" carousel rail powered by single-source `CatalogueCard.js` with SectionHeader VII and 2px progress track.
  10. **Token discipline**: Zero raw hex color values in `ProductClient.js`. All styles use `globals.css` design tokens.
- **Verification**: Verified with `npm run lint` (0 errors), `npm run build` (all 29 routes passed), and data verification on `/product/chanel-item-8`.
- **Gate**: Phase 6 verified and closed. Proceed to Phase 7.

---

### 🧪 Phase 7: Stress-Test Fixtures & Final Verification
- **Objective**: Build data-agnostic dev test fixtures, execute full visual regression verification, and confirm zero build or lint warnings.
- **Scope & Completion Criteria**:
  1. **Dev Fixtures Route (`/dev/fixtures`)**:
     - Case A: Title lengths (3-word concise title compared to 25-word multi-line title with line clamping).
     - Case B: Missing and broken image fallbacks using `DoubleRuleFrame` and fallback artwork.
     - Case C: Extreme price formatting (Rs 999 compared to Rs 4,500,000) using `PriceBlock.js`.
     - Case D: Scarcity states (Out of Stock, 1 unit remaining, 4 units with `StockMeter`, 500 units normal) using `Badge.js` and `StockMeter.js`.
     - Case E: Render single-source `CatalogueCard` with all edge cases.
     - Layout bounds: Enforce 64px desktop gutters using `<Container>` and design tokens.
  2. **Codebase & Build Verification**:
     - Run `npm run lint` with 0 errors.
     - Run `NODE_OPTIONS="--no-network-family-autoselection" npm run build` with 0 errors across all routes.
     - Test `/dev/fixtures` route HTTP response and component stability.
  3. **Working Tree Hygiene**:
     - Confirm zero temporary images, test dumps, or scratch files remain in the working tree.
- **Verification**: Final verification report posted to coordinator with all criteria met.
