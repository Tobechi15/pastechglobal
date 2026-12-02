import type { NextConfig } from "next";

function storageHostname() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  if (!endpoint) return null;
  try {
    return new URL(endpoint).hostname;
  } catch {
    return null;
  }
}

const storageHost = storageHostname();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Branch storage endpoints look like <branch-id>.storage.<cell>.<region>.aws.neon.tech
      ...(storageHost ? [{ protocol: "https" as const, hostname: storageHost }] : []),
      { protocol: "https", hostname: "**.aws.neon.tech" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
