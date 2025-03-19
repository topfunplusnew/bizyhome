# 第一阶段：构建阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20 AS builder

# 接收构建参数
ARG BUILD_TYPE=all

# 设置环境变量
ENV BUILD_TYPE=${BUILD_TYPE}
ENV NODE_ENV=production
ENV CI=true

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm install

# 复制应用程序代码
COPY . .

# 显示环境和目录信息以帮助调试
RUN echo "Current directory:" && ls -la
RUN echo "Node version:" && node -v
RUN echo "NPM version:" && npm -v
RUN echo "Environment:" && env

# 根据BUILD_TYPE参数构建不同版本
RUN echo "Building ${BUILD_TYPE} version of application..."
RUN if [ "$BUILD_TYPE" = "pc" ]; then \
        echo "Building PC version only" && \
        export NEXT_PUBLIC_PLATFORM=pc && \
        npm run build --verbose; \
    elif [ "$BUILD_TYPE" = "wap" ]; then \
        echo "Building WAP version only" && \
        export NEXT_PUBLIC_PLATFORM=wap && \
        npm run build --verbose; \
    else \
        echo "Building complete version" && \
        npm run build --verbose; \
    fi

# 第二阶段：运行阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20

# 接收构建参数
ARG BUILD_TYPE=all
ENV BUILD_TYPE=${BUILD_TYPE}
ENV NODE_ENV=production

# 设置工作目录
WORKDIR /app

# 从构建阶段复制构建好的应用
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# 全局安装 PM2
RUN npm install -g pm2

# 暴露端口
EXPOSE 3000

# 输出构建类型信息
RUN echo "Currently running ${BUILD_TYPE} version"

# 使用 PM2 运行应用
CMD ["pm2-runtime", "start", "npm", "--", "start"]