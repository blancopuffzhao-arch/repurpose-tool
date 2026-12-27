import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Env vars are read at runtime inside route handlers only.
  // No API key is required at build time (mock mode works without one).
};

export default nextConfig;
