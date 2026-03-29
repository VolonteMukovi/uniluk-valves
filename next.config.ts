import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * En dev : éviter le cache disque (EPERM antivirus / plusieurs `next dev`).
   * Ne pas utiliser `cache: false` : cela peut provoquer des chargements de modules
   * incohérents en HMR → TypeError « Cannot read properties of undefined (reading 'call') ».
   */
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: "memory" };
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
