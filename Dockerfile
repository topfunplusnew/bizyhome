# 第一阶段：构建阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20 AS builder

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 仅安装生产依赖，减少 `node_modules` 体积
RUN npm install --omit=dev

# 复制应用程序代码
COPY . .

# 构建 Next.js 应用
RUN npm run build

# 第二阶段：运行阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20

# 设置工作目录
WORKDIR /app

# 仅复制必要的构建产物，避免不必要的文件占用空间
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

# 仅安装生产依赖
RUN npm install --omit=dev

# 安装 `pm2`
RUN npm install -g pm2

# 设置环境变量，优化 Next.js 运行
ENV NODE_ENV=production

# 暴露端口
EXPOSE 3000

# 使用 `pm2` 运行 Next.js
CMD ["pm2-runtime", "start", "npm", "--", "start"]
