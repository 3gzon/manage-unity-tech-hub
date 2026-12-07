import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@unity/ui', '@unity/types'],
};

export default nextConfig;
