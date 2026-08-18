export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys-eosin.vercel.app';
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/account/', '/checkout/', '/wishlist/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
