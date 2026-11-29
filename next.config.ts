import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Identificação de autoria em todas as respostas do site
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Autoria", value: "SIGOA - MFS-SIGOA-2026 - Mateus Frantz Schmidt" }],
      },
    ];
  },
};

export default nextConfig;
