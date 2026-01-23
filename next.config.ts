import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mc-heads.net",
        pathname: "/avatar/**", // allow avatar images
      },
      {
        protocol: "https",
        hostname: "mc-heads.net",
        pathname: "/body/**", // allow full body images
      },
    ],
  },
};

export default nextConfig;
