# Ashley's Redesign Master Plan — "The Catalogue"

**Repository:** `/home/ahmad/Code/ashleys`  
**Active Redesign Branch:** `redesign`  
**Original UI Fallback Branch:** `original-ui` (restore anytime via `git checkout original-ui`)  
**Design Concept:** Collector's Catalogue / Auction-House Lot Book for the Web  
**Primary Currency / Market:** PKR ("Rs"), Pakistan-First Luxury & Heritage  
**Master Spec Source:** `/home/ahmad/Downloads/ashleys-homepage-redesign-plan.md`  

---

## 1. Design DNA & Signature Devices
1. **Lot Numbers (`No. 042`)**: Small tabular numerals in `--ink-3` on every card, spotlight, and PDP.
2. **Plates**: Museum plate captions (`Plate III — Leather Goods, Autumn Drop`) beneath featured imagery.
3. **Roman-Numeral Section Marks**: `I.`, `II.`, `III.` in brass with thin hairlines (`[brass numeral I.] [thin brass rule ────→] [H2] [right-aligned "View all →"]`).
4. **Double-Rule Frames**: 1px ink line + offset 1px brass line (4px offset) framing hero plates, spotlight, and newsletter.
5. **Stock Meters**: Thin 2px progress bar + live text (`38 of 120 remaining`, `Only 3 left`) driven by real inventory counts.
6. **The Vault**: An atmospheric, dark deep-forest-green (`--forest: #1D2A24`) section mid-page holding the rarest/low-stock pieces.
7. **Drop Clock**: Countdown to the next drop in hero and announcement bar.
8. **Sharp Luxury Geometry**: **0px border-radius** on cards, buttons, and images (classic bookbinding look), 2px on inputs, pill only for chips.
9. **Zero Fake Data Rule**: Sections automatically hide themselves if real data is missing (The Vault hides if <3 pieces; Voices hides if <6 reviews; Drop Clock hides if no drop is scheduled).

---

## 2. Design Tokens (Single Source of Truth)

```css
:root {
  /* Paper & Ink */
  --paper:       #F7F3EC;   /* page dominant canvas (70%) */
  --paper-2:     #EFE9DE;   /* alt sections, image backdrops */
  --paper-3:     #E6DFD0;   /* skeleton shimmer, pressed */
  --white:       #FFFFFF;   /* cards on paper-2, menus, drawers */
  --ink:         #16130F;   /* text + primary button (20%) */
  --ink-2:       #4F4A42;   /* secondary text (≥7:1 on --paper) */
  --ink-3:       #675F54;   /* tertiary text, lot numbers (≥5:1 on --paper) */
  --line:        #DDD5C5;   /* hairlines */
  --line-strong: #BFB59F;

  /* Signature Accents */
  --forest:      #1D2A24;   /* The Vault / footer / dark bands (7%) */
  --forest-2:    #26362E;
  --brass:       #B08D4F;   /* ornaments, rules, numerals ON DARK (3%) */
  --brass-text:  #7F5F33;   /* brass text on paper (≥4.6:1 WCAG AA) */
  --brass-soft:  #EADFC8;

  /* Status */
  --sale:        #A8231B;
  --sale-bg:     #F9E6E3;
  --low:         #7A4F00;
  --low-bg:      #FBEFD3;
  --ok:          #1F6B4A;
  --ok-bg:       #E1F0E7;
  --focus:       #16130F;

  /* Scrims & Shadows */
  --scrim-hero:   linear-gradient(90deg, rgba(22,19,15,.60) 0%, rgba(22,19,15,.28) 42%, rgba(22,19,15,0) 70%);
  --scrim-tile:   linear-gradient(to top, rgba(22,19,15,.74) 0%, rgba(22,19,15,0) 58%);
  --shadow-menu:   0 24px 56px rgba(22,19,15,.14);
  --shadow-drawer: -16px 0 48px rgba(22,19,15,.16);
}
```

---

## 3. Typography Scale (Two Families Only)
* **Display Serif**: *Cormorant Garamond* (or *Newsreader* / *Playfair Display*)
  * Hero H1: 76px / 76px (desktop) → 44px / 46px (mobile)
  * H2 Sections: 48px / 52px (desktop) → 34px / 38px (mobile)
  * H3 Tiles/Cards: 30px / 34px (desktop) → 24px / 28px (mobile)
  * Roman Numeral Marks: Display Italic 20px in `--brass-text`
* **UI Sans**: *Inter*
  * Eyebrow: 12px / 16px uppercase, 0.14em tracking, weight 600
  * Body L: 18px / 30px, weight 400
  * Body: 16px / 26px, weight 400
  * Card Title: 15px / 20px sentence case, 2-line clamp, weight 500
  * Price & Lot Numbers: 16px / 22px tabular numerals, weight 600
  * Plate Caption: 13px / 18px in `--ink-3`
  * Badge Micro: 11px / 14px uppercase, 0.08em tracking, weight 600

---

## 4. Master 7-Phase Execution Plan

### 🏛️ Phase 1: Design Tokens, Typography & Foundations (S1)
- [ ] Update `src/app/globals.css` with the complete "The Catalogue" token set.
- [ ] Configure *Cormorant Garamond* & *Inter* via `next/font/google` with tabular numbers.
- [ ] Implement global double-ring `:focus-visible` (2px ink + 2px paper).
- [ ] Add accessible skip-to-content link `<a href="#main-content">` and `id="main-content"` on `<main>`.
- [ ] Build `/dev/styleguide` page (dev-only) showing all tokens, typography, and contrast.
- [ ] Code analysis, lint, and visual verification.

### 🧩 Phase 2: Core Components & Shared Primitives (S5 + S6)
- [ ] `DoubleRuleFrame.js`: 1px ink + offset 1px brass frame with 4px offset.
- [ ] `SectionHeader.js`: Brass Roman numeral (`I.`, `II.`) + expanding brass rule + serif H2 + "View all →".
- [ ] `StockMeter.js`: 2px track with ink/brass fill and accessible `role="progressbar"`.
- [ ] `PlateCaption.js`: `Plate {Roman} — {Caption}` in 13px `--ink-3`.
- [ ] `Button.js`: 0px radius, 52/44/36px heights (Primary, Secondary, Tertiary, Light/Brass).
- [ ] `Badge.js`: Single badge priority (*Sold out > Sale > Low stock > New*) with backdrop `rgba(247,243,236,.92)`.
- [ ] `CatalogueCard.js`: Lot number (`No. 042`), 4:5 image, desktop hover bar (44px), mobile 44px "+", stock meter, tabular pricing.
- [ ] Mount global `Toaster` from `sonner` in `layout.js` styled for luxury feedback.
- [ ] Code analysis, lint, and visual verification.

### 🧭 Phase 3: Announcement Bar, Header, Search & Navigation (S2)
- [ ] `AnnouncementBar.js`: 36px non-sticky bar with rotating messages (free shipping + next drop countdown) and 7-day dismiss memory.
- [ ] `Header.js`: Exact 72px desktop / 56px mobile sticky chrome, shrinking to 64px on 80px scroll.
- [ ] Pure Display Serif wordmark (30px) without sub-logo tagline clutter.
- [ ] Static SSR Account Icon (zero layout pop-in or skeleton flicker).
- [ ] Dynamic Wishlist & Cart badge counters (18px circle, 11px/600 text, instant optimistic updates).
- [ ] Mega Menu: 120ms hover intent open delay, 200ms close grace, `Esc` keyboard dismissal, 3-zone disclosure layout.
- [ ] Full-width Search Overlay: Combobox pattern with keyboard navigation (↑/↓/Enter) and thumbnail grouped results.
- [ ] Mobile Navigation Drawer: Full-height 88vw drawer from left.
- [ ] Code analysis, lint, and visual verification.

### 🌟 Phase 4: Hero, Assurance Strip & The Index (S3 + S4)
- [ ] `CatalogueHero.js`: Layered collage with main 4:5 plate in double-rule frame, overlapping 3:4 detail shot, real H1 "Quality worth *finding.*", dual CTAs, live drop meter.
- [ ] `AssuranceStrip.js`: 64px bar with 4 core trust pillars and divider rules.
- [ ] `TheIndex.js`: Asymmetric editorial collections grid (large 2-row card on left, 2×2 grid on right with Roman numeral marks and Plate captions).
- [ ] Code analysis, lint, and visual verification.

### 📦 Phase 5: Drops Rail, Spotlight & The Vault (S5 + S6)
- [ ] `NowShowingRail.js`: Scroll-snap carousel of `CatalogueCard`s with custom scroll position line.
- [ ] `FindOfTheWeek.js` (Spotlight): Museum label layout, double-rule frame, pulsing brass hotspots with popovers, specification table.
- [ ] `TheVault.js`: Deep forest-green dark section (`#1D2A24`), radial vignette, 3 rare pieces, brass stock meters (`Only 3 left`). Auto-hide if <3 items.
- [ ] Code analysis, lint, and visual verification.

### 🏷️ Phase 6: Budget Plates, Tabbed New Arrivals & Social Proof (S7 + S8)
- [ ] `ShopByBudget.js`: 3 price plates with collage thumbnails + gift guide chips.
- [ ] `NewArrivalsTabbed.js`: Category tablist with crossfade transitions, 4×2 grid.
- [ ] `AshleysStandard.js`: 3 numbered pillars (`01`, `02`, `03`) + verified proof counters.
- [ ] `VoicesReviews.js`: 4.8 aggregate rating + verified buyer review cards (auto-hides if <6 reviews).
- [ ] `OurStory.js`: Portrait photo with double-rule frame + founder note + signature.
- [ ] Code analysis, lint, and visual verification.

### 📬 Phase 7: Drop List Newsletter, Forest Footer & Full Assembly (S9 + S10)
- [ ] `DropListNewsletter.js`: Deep forest-green band with double-rule brass frame, 52px input, brass join button, inline status.
- [ ] `CatalogueFooter.js`: 4-column layout, legal links, payment marks, 20vw clipped brand watermark.
- [ ] Assemble full homepage in `src/app/page.js`.
- [ ] Comprehensive responsive verification (360px, 768px, 1024px, 1440px).
- [ ] Code analysis, lint, textbook standards check, and production build verification (`npm run build`).

---

## 5. Phase Verification Protocol
After every phase:
1. **Analyze Code**: Check for adherence to textbook coding standards, clean separation of concerns, and zero raw hex values outside tokens.
2. **Typecheck & Lint**: Ensure no syntax or runtime errors.
3. **Visual Verification**: Verify rendering, contrast, responsiveness, and interaction.
4. **Fix Immediate Findings**: Resolve any defects before proceeding to the subsequent phase.
