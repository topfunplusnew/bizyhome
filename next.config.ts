// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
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
            key: 'Access-Control-Allow-Origin',
            value: process.env.ALLOWED_ORIGINS || '*',
          },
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
    APP_VERSION: process.env.npm_package_version,
    BUILD_TIME: new Date().toISOString(),
  },
  // devServer 配置已移除，Next.js 15 不再支持此配置项
};

export default nextConfig;
