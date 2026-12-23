import type { NextConfig } from "next";
import { getApiBaseUrl } from "./lib/api/baseUrl";

const nextConfig: NextConfig = {
  // Logins go through the website's own address. Browsers don't send the cookie that renews
  // a login to a backend on another domain, so players were logged out after 15 minutes.
  async rewrites() {
    return [{ source: "/backend-auth/:path*", destination: `${getApiBaseUrl()}/auth/:path*/` }];
  },
};

export default nextConfig;
