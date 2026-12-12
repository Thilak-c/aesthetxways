import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  allowedDevOrigins: [
    '192.0.0.2',
    '*.*.*.*',
    '*.*.*',
    '*.*',
    'localhost',
    '*.localhost',
    '*.local',
    '**.local',
    '*.trycloudflare.com',
    '**.trycloudflare.com',
    '*.lhr.life',
    '**.lhr.life',
    '*.ngrok-free.app',
    '**.ngrok-free.app',
    '*.loca.lt',
    '**.loca.lt',
    ...(process.env.ALLOWED_DEV_ORIGINS ? process.env.ALLOWED_DEV_ORIGINS.split(',') : [])
  ],
};

export default nextConfig;
