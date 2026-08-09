import type { NextConfig } from "next";

// Aspire injects the backend URL via service discovery environment variables
// when the frontend is registered with .WithReference(backend).
// The variable name follows the pattern: services__<name>__<endpoint>__<index>
const backendUrl =
  process.env["services__backend__https__0"] ??
  process.env["services__backend__http__0"] ??
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  "http://localhost:7071";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
