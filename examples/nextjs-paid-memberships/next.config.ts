import type { NextConfig } from "next";

// The same two settings create-next-app turns on.
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
