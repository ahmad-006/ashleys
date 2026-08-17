git add next.config.mjs src/components/layout/Header.js src/app/admin/layout.js src/app/admin/orders/AdminOrdersClient.js src/app/account/AccountDashboard.js src/app/actions/admin.js src/app/api/admin/orders/payment/route.js
git commit -m "fix: resolve UI bugs, add sticky nav, and revalidate order caches"
git add src/app/account/page.js src/app/all-products/page.js src/app/checkout/page.js src/app/checkout/success/page.js src/app/collections/*/page.js src/app/collections/page.js src/app/wishlist/page.js src/app/admin/page.js src/app/admin/products/page.js src/app/admin/storefront/page.js src/app/admin/orders/page.js src/app/admin/orders/OrdersFetcher.js src/app/admin/products/ProductsFetcher.js src/app/admin/storefront/StorefrontFetcher.js src/app/admin/DashboardStats.js src/app/admin/components/ProtectedAdmin.js src/app/layout.js src/app/product/*/page.js
git commit -m "feat(performance): implement full Partial Prerendering (PPR) architecture"
git add src/app/api/search src/components/layout/SearchPalette.js src/lib/data src/components/products src/app/admin/categories/AdminCategoryClient.js src/app/actions/checkout.js src/app/actions/reviews.js src/app/admin/products/AdminProductClient.js
git commit -m "feat: implement global search palette and optimize data fetching"
git add .
git commit -m "chore: clean up and finalize remaining code updates"
git push
