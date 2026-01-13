// next.config.ts
import type { NextConfig } from 'next';
import { getEnvConfig } from './config/env.config.mjs';

// 获取环境配置
const envConfig = getEnvConfig();
import withPWA from 'next-pwa';

const nextConfig: NextConfig = {
  output: 'standalone',
  assetPrefix: envConfig.CDN_URL || process.env.CDN_URL || '',
  images: {
    // domains: [
    //   'bizyair-prod.oss-cn-shanghai.aliyuncs.com',
    //   'bizyair-dev.oss-cn-shanghai.aliyuncs.com'
    // ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'bizyair-prod.oss-cn-shanghai.aliyuncs.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'bizyair-dev.oss-cn-shanghai.aliyuncs.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage-dev.bizyair.cn',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.bizyair.cn',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.aliyuncs.com', // 匹配所有子域名
      },
      {
        protocol: 'https',
        hostname: '**.bizyair.cn', // 匹配所有子域名
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.thirdwx.qlog',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '**.thirdwx.qlog',
        pathname: '/**',
      },
    ],
  },
  reactStrictMode: true,
  transpilePackages: ['@acme/ui', 'lodash-es'],
  serverExternalPackages: ['sharp', 'onnxruntime-node'], // 替换为新的配置项
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Access-Control-Expose-Headers',
            value: 'authorization',
          },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    // 排除 WebSocket 服务相关依赖
    if (!isServer) {
      config.externals = config.externals || [];
      config.externals.push('ws');
    }

    // 添加自定义 loader
    config.module?.rules?.push({
      test: /\.node$/,
      use: 'node-loader',
    });

    return config;
  },
  env: {
    ...envConfig, // 注入环境配置
    APP_VERSION: process.env.npm_package_version,
    BUILD_TIME: new Date().toISOString(),
  },
  // devServer 配置已移除，Next.js 15 不再支持此配置项
};

// PWA 配置 - 仅在生产环境中应用
const pwaConfig = withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV !== 'production',
  runtimeCaching: [
    // 图片缓存 - 所有图片资源
    {
      urlPattern:
        /^https:\/\/(.*\.aliyuncs\.com|storage.*\.bizyair\.cn|static\.bizyair\.cn)\/.+\.(png|jpg|jpeg|webp|gif|svg|avif).*$/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 500,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30天
          purgeOnQuotaError: true,
        },
        cacheableResponse: { statuses: [0, 200] },
      },
    },
  ],
});

export default pwaConfig(nextConfig);
