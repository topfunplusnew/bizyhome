# 第一阶段：构建阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20 AS builder

# 接收构建参数
ARG BUILD_TYPE=all

# 设置环境变量
ENV BUILD_TYPE=${BUILD_TYPE}
ENV NODE_ENV=production

# 根据BUILD_TYPE设置NEXT_PUBLIC_PLATFORM环境变量
ENV NEXT_PUBLIC_PLATFORM=${BUILD_TYPE}

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖（包括开发依赖，但仅用于构建阶段）
RUN npm install --include=dev
RUN npm install postcss-pxtorem@6.1.0 --save-dev
RUN npm install cross-env -g

# 复制应用程序代码
COPY . .

# 解决postcss-pxtorem路径问题
RUN mkdir -p node_modules/next/dist/build/webpack/config/blocks/css/node_modules
RUN cp -r node_modules/postcss-pxtorem node_modules/next/dist/build/webpack/config/blocks/css/node_modules/

# 打印调试信息
RUN echo "Checking environment and configuration:"
RUN echo "NEXT_PUBLIC_PLATFORM=${NEXT_PUBLIC_PLATFORM}"
RUN echo "Current postcss config:"
RUN cat postcss.config.mjs
RUN echo "Checking module installations:"
RUN ls -la node_modules/postcss-pxtorem/
RUN ls -la node_modules/next/dist/build/webpack/config/blocks/css/node_modules/postcss-pxtorem/ || echo "Link not created successfully"

# 根据BUILD_TYPE参数构建不同版本
RUN echo "Building ${BUILD_TYPE} version of application..."
RUN if [ "$BUILD_TYPE" = "pc" ]; then \
        echo "Building PC version only" && \
        cross-env NEXT_PUBLIC_PLATFORM=pc npm run build; \
    elif [ "$BUILD_TYPE" = "wap" ]; then \
        echo "Building WAP version only" && \
        cross-env NEXT_PUBLIC_PLATFORM=wap npm run build; \
    else \
        echo "Building complete version" && \
        npm run build; \
    fi

# 第二阶段：生产镜像
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20 AS production

# 接收构建参数
ARG BUILD_TYPE=all
ENV BUILD_TYPE=${BUILD_TYPE}
ENV NODE_ENV=production
ENV NEXT_PUBLIC_PLATFORM=${BUILD_TYPE}

# 设置工作目录
WORKDIR /app

# 只复制package.json文件
COPY package.json ./

# 只安装生产依赖
RUN npm install --only=production

# 从构建阶段复制构建好的应用和必要文件
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/postcss.config.mjs ./

# 全局安装 PM2
RUN npm install -g pm2

# 暴露端口
EXPOSE 3000

# 输出构建类型信息
RUN echo "Currently running ${BUILD_TYPE} version"

# 使用 PM2 运行应用
CMD ["pm2-runtime", "start", "npm", "--", "start"]