import createNextIntlPlugin from 'next-intl/plugin';

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },

  // Cloudflare Pages configuration - remove static export since we have API routes
  trailingSlash: false,

  images: {
    // Negotiate modern formats for supported browsers; Next's optimizer keeps
    // the original source URL and serves appropriately sized derivatives.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },

  // Cloudflare Pages optimization
  poweredByHeader: false,

  // External packages for server components (Next.js 15+)
  serverExternalPackages: ["firebase-admin"],

  compress: true,
  productionBrowserSourceMaps: false,
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl(nextConfig);
