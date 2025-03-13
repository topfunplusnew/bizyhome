# 第二阶段：运行阶段
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20

# 设置工作目录
WORKDIR /app

# 从构建阶段复制构建好的应用
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# 全局安装 PM2
RUN npm install -g pm2

# 删除不必要的文件
RUN rm -rf /app/node_modules/.cache

# 暴露端口
EXPOSE 3000

# 使用 PM2 运行应用
CMD ["pm2-runtime", "start", "npm", "--", "start"]