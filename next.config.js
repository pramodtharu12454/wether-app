/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // Keep `next dev` files separate so they cannot collide with `next build`.
  ...(process.env.NODE_ENV === 'development' ? { distDir: 'dev-build' } : {}),
};
module.exports = nextConfig;
