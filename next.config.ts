import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    // Imported product photos (public/img) and uploads from the panel (Netlify Blobs, served under /media).
    // On Netlify these go through the Image CDN: AVIF/WebP, resized per screen.
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/img/**' }, { pathname: '/media/**' }],
  },
  experimental: {
    // One 404 page for both root layouts (the public site and the admin panel).
    globalNotFound: true,
    serverActions: { bodySizeLimit: '6mb' },
  },
  async redirects() {
    // Addresses of the old WooCommerce shop, so links from Google and Instagram keep working.
    return [
      { source: '/product/:slug/', destination: '/produs/:slug/', permanent: true },
      {
        source: '/product-category/:parent/:slug/',
        destination: '/produse/:slug/',
        permanent: true,
      },
      { source: '/product-category/:slug/', destination: '/produse/:slug/', permanent: true },
      { source: '/shop/', destination: '/produse/', permanent: true },
      { source: '/magazin/', destination: '/produse/', permanent: true },
      { source: '/cart/', destination: '/rezervare/', permanent: true },
      { source: '/cos/', destination: '/rezervare/', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
