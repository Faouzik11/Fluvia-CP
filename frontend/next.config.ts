import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  async rewrites() {
    const backend = process.env.FLUVIA_API_URL ?? "http://127.0.0.1:8000";
    return [{
      source: "/api/v1/:path*",
      destination: new URL("/api/v1/:path*", backend).href,
    }];
  },
  
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
};

export default nextConfig;
