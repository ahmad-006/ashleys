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

## The 17 Inviolable KEEP Regression Guards (K1–K17)
- **K1**: Hero plate + text column must fit comfortably above the fold at 1366×768 desktop.
- **K2**: Section header pattern: Roman numeral prefix + fine rule + Serif H2 + right action link.
- **K3**: ~63px sticky header with wordmark on the 64px gutter, all-caps nav, and live green dot on *THE DROP*.
- **K4**: Announcement bar with rotating messages + dismiss ✕.
- **K5**: Product card anatomy (lot chip, wishlist heart, hover quick-add bar, material line, compare-at pricing, reserved text rows).
- **K6**: Carousel arrows with disabled states at scroll boundaries.
- **K7**: *The Vault* dark section with hover double brass frame.
- **K8**: Materials marquee ticker.
- **K9**: Four brand pillars + honest metrics stat band.
- **K10**: Voices consensus card + review cards with source chips.
- **K11**: Forest newsletter band with inward double-rule frame.
- **K12**: Forest 4-column footer with ghost wordmark.
- **K13**: Clean RESTful route slugs (`/collections/[slug]`, `/product/[slug]`).
- **K14**: Skeleton loading concept.
- **K15**: Full-width 52px+ Add-to-bag button with price integrated inside.
- **K16**: Plain-language functional labels (*Track Order*, *Terms of Sale*, *Wishlist*).
- **K17**: Inward double-rule frame on hero plate and PDP gallery.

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

### 💎 Phase 6: Page Loading & Product Detail Page (PDP)
- **Objective**: REMOVE full-screen splash transition (LD-1 P0), build inline PDP skeleton, and perfect the product detail experience.
- **Tasks**:
  1. **LD-1 (P0)**: **Completely remove full-screen route-transition splash loader.** Ensure route navigation swaps directly into page layout with inline Suspense skeleton.
  2. **LD-2**: Implement inline PDP skeleton in `loading.js` / Suspense matching gallery + buy-box layout.
  3. **PD-1**: Accessible breadcrumbs with JSON-LD schema (`Home / Collections / [Collection] / [Product]`).
  4. **PD-2 & PD-3**: Sticky buy-box + First-fold budget: ensure title, price, primary variant, and Add-to-bag CTA sit above fold at 1366×768; show sticky buy bar when scrolled past CTA.
  5. **PD-4 to PD-7**: Multi-image gallery: vertical desktop thumbnail rail, mobile swipe slider with dots, click-to-open accessible zoom/lightbox modal (`Esc`, arrows).
  6. **PD-11**: Variant selectors: color swatches with tooltips, size pills, unstitched fabric length options.
  7. **PD-12**: Full-width Add-to-bag button with live total price embedded inside button.
  8. **PD-14**: Delivery estimator with Pakistani city selector (Karachi, Lahore, Islamabad, etc.).
  9. **PD-15**: Clean, keyboard-accessible accordions for Details, Fabric & Care, Delivery & Returns.
  10. **PD-17**: Reviews display + accessible write-a-review modal form.
  11. **PD-19**: Related products rail using single-source `CatalogueCard`.
- **Verification**: Click from listing to PDP — verify NO full-screen splash; verify gallery thumbnails and lightbox; verify add-to-bag with price; verify fold compliance at 1366×768.
- **Gate**: Stop and wait for user approval before starting Phase 7.

---

### 🧪 Phase 7: Stress-Test Fixtures & Final Verification
- **Objective**: Build dev test fixtures, run full visual regression suite, and verify WCAG 2.2 / production build.
- **Tasks**:
  1. **Dev Fixtures Route** (`/dev/fixtures`): Dev-only route rendering stress-test cases (3-word title vs 25-word title, broken images with fallback, Rs 999 vs Rs 4,500,000, 1 left vs out of stock).
  2. **Visual Regression & Multi-Viewport Verification**: Capture and compare screenshots across `390`, `768`, `1024`, `1366`, `1440px`.
  3. **Accessibility**: Verify axe-core 0 critical/serious violations, contrast ≥ 4.5:1, touch targets ≥ 44×44px, keyboard tab order.
  4. **Production Build**: Run `npm run build` and ensure 0 errors, 0 warnings across all 29+ routes.
- **Verification**: Complete test report, before/after screenshot comparisons, and confirmation of all closed issue IDs.
