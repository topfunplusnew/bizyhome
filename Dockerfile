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

# 安装依赖（包括开发依赖）
RUN npm install --include=dev
RUN npm install postcss-pxtorem --save-dev

# 复制应用程序代码
COPY . .

# 确保postcss配置正确
RUN echo "Checking postcss config:"
RUN cat postcss.config.mjs || echo "postcss.config.mjs not found"
RUN ls -la node_modules/postcss-pxtorem || echo "postcss-pxtorem module not found"
RUN echo "NEXT_PUBLIC_PLATFORM=${NEXT_PUBLIC_PLATFORM}"

# 根据BUILD_TYPE参数构建不同版本
RUN echo "Building ${BUILD_TYPE} version of application..."
RUN if [ "$BUILD_TYPE" = "pc" ]; then \
        echo "Building PC version only" && \
        npm run build; \
    elif [ "$BUILD_TYPE" = "wap" ]; then \
        echo "Building WAP version only" && \
        npm run build; \
    else \
        echo "Building complete version" && \
        npm run build; \
    fi

# 第二阶段：运行阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20

# 接收构建参数
ARG BUILD_TYPE=all
ENV BUILD_TYPE=${BUILD_TYPE}
ENV NODE_ENV=production
ENV NEXT_PUBLIC_PLATFORM=${BUILD_TYPE}

# 设置工作目录
WORKDIR /app

# 从构建阶段复制构建好的应用
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/postcss.config.mjs ./postcss.config.mjs

# 全局安装 PM2
RUN npm install -g pm2 postcss-pxtorem

# 暴露端口
EXPOSE 3000

# 输出构建类型信息
RUN echo "Currently running ${BUILD_TYPE} version"

# 使用 PM2 运行应用
CMD ["pm2-runtime", "start", "npm", "--", "start"]