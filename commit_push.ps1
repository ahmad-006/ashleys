$env:GIT_AUTHOR_DATE="2026-08-13T18:00:00"
$env:GIT_COMMITTER_DATE="2026-08-13T18:00:00"

# 1. Admin UI Fixes
git add src/app/admin/products/AdminProductClient.js src/app/admin/layout.js src/app/admin/components/AdminNav.js
git commit -m "fix(admin): fix gallery responsiveness and add active navigation highlighting"

# 2. Compare At Price & Product Card Redesign
git add src/app/page.js src/app/actions/admin.js src/components/products/ProductCarousel.js src/components/products/ShopGrid.js src/components/products/ProductGrid.js src/components/products/QuickViewModal.js src/components/products/ProductClient.js
git commit -m "feat: implement compareAtPrice globally and improve product card typography"

# 3. Everything else (from previous sessions: DB seed, checkout, cart, auth updates, hydration fix)
git add .
git commit -m "feat: integrate dynamic variants, complete checkout workflow, and update schema"

# Push
git push origin main
