/** @type {import('next').NextConfig} */
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  poweredByHeader: false,
  compress: true,
  trailingSlash: true,
  ...(isStaticExport ? { output: "export" } : {}),
  experimental: isStaticExport
    ? {}
    : {
        serverActions: {
          bodySizeLimit: "6mb",
        },
      },
  async headers() {
    if (isStaticExport) {
      return [];
    }
    return [
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/assets/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    ...(isStaticExport ? { unoptimized: true } : {}),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "bestinterstatemovingandstorage.com",
      },
      {
        protocol: "https",
        hostname: "www.bestinterstatemovingandstorage.com",
      },
    ],
  },
};

export default nextConfig;
