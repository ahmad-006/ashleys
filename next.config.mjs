/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    cacheComponents: true, // Enables the new cache model and "use cache" directive
  },
};

export default nextConfig;
