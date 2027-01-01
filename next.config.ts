import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  devIndicators: false,
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
