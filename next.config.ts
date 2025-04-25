// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [
      'bizyair-prod.oss-cn-shanghai.aliyuncs.com',
      'bizyair-dev.oss-cn-shanghai.aliyuncs.com'
    ]
  },
  reactStrictMode: true,
  transpilePackages: ["@acme/ui", "lodash-es"],
  serverExternalPackages: ["sharp", "onnxruntime-node"], // 替换为新的配置项
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { 
            key: "Access-Control-Allow-Origin",
            value: process.env.ALLOWED_ORIGINS || "*"
          },
          { 
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS"
          },
          { 
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization, X-Requested-With"
          },
          { 
            key: "Access-Control-Max-Age",
            value: "86400"
          },
          { 
            key: "X-Content-Type-Options",
            value: "nosniff"
          },
          {
            key: "Access-Control-Expose-Headers",
            value: "authorization"
          }
        ]
      }
    ]
  },
  webpack: (config, { isServer }) => {
    // 排除 WebSocket 服务相关依赖
    if (!isServer) {
      config.externals = config.externals || []
      config.externals.push("ws")
    }

    // 添加自定义 loader
    config.module?.rules?.push({
      test: /\.node$/,
      use: "node-loader"
    })

    return config
  },
  env: {
    APP_VERSION: process.env.npm_package_version,
    BUILD_TIME: new Date().toISOString()
  },
  devServer: {
    host: '0.0.0.0',
  }
}

export default nextConfig;