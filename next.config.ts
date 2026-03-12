import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '/.env'), quiet: true });

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const allowedOrigins = [process.env.FRONTEND_URL, process.env.BACKEND_URL]
  .filter(Boolean)
  .map(url => new URL(url!).hostname);

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH || '',
  reactStrictMode: true,
  images: { unoptimized: true },
  allowedDevOrigins: allowedOrigins,

  // Fix file watching for ngrok/Docker
  webpack: (config, { dev }) => {
    if (dev && !config.watchOptions) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },

  env: {
    BACKEND_URL: process.env.BACKEND_URL,
    API_URL: process.env.API_URL,
    SWITCH_TO_YII_ENABLED: process.env.SWITCH_TO_YII_ENABLED,
    // COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
    API_ENCRYPTION_KEY: process.env.API_ENCRYPTION_KEY,
    NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || '',
    NEXT_PUBLIC_ACTIVE_THEME: process.env.NEXT_PUBLIC_ACTIVE_THEME || 'nifty',
  },
  async redirects() {
    return [
      { source: '/admin/user/login', destination: '/login', permanent: true },
      { source: '/site/login', destination: '/login', permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);