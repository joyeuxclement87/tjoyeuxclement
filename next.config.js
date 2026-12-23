/** @type {import('next').NextConfig} */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabasePattern = [];
try {
  if (supabaseUrl) {
    const u = new URL(supabaseUrl);
    supabasePattern = [
      {
        protocol: u.protocol.replace(':', ''),
        hostname: u.hostname,
        pathname: '/storage/v1/object/public/**',
      },
    ];
  }
} catch {
  /* invalid URL: image optimisation for remote media stays disabled */
}

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: supabasePattern,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    imageSizes: [400, 600, 900],
  },
}

module.exports = nextConfig
