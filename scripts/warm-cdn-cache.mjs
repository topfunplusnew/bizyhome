#!/usr/bin/env node

/**
 * CDN 缓存预热脚本
 * 在构建完成后，请求所有静态资源以预热 CDN 缓存
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

// 从环境变量获取 CDN URL
const CDN_URL = process.env.CDN_URL;

if (!CDN_URL) {
  console.error('错误: 未设置 CDN_URL 环境变量');
  process.exit(1);
}

console.log(`开始预热 CDN 缓存: ${CDN_URL}`);
console.log('='.repeat(60));

// 静态文件目录
const STATIC_DIR = path.join(process.cwd(), '.next/static');

// 检查静态文件目录是否存在
if (!fs.existsSync(STATIC_DIR)) {
  console.error(`错误: 静态文件目录不存在: ${STATIC_DIR}`);
  process.exit(1);
}

/**
 * 递归获取目录下的所有文件
 */
function getAllFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      getAllFiles(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  });

  return fileList;
}

/**
 * 发送 HTTP GET 请求
 */
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https://') ? https : http;
    const startTime = Date.now();

    protocol
      .get(url, res => {
        const duration = Date.now() - startTime;

        // 消费响应数据，避免内存泄漏
        res.on('data', () => {});

        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            duration,
            url,
          });
        });
      })
      .on('error', err => {
        reject({
          error: err.message,
          url,
        });
      });
  });
}

/**
 * 并发控制函数
 */
async function processBatch(urls, concurrency = 10) {
  const results = {
    success: 0,
    notFound: 0,
    failed: 0,
    errors: [],
  };

  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    const promises = batch.map(async url => {
      try {
        const result = await fetchUrl(url);

        if (result.statusCode === 200) {
          results.success++;
          console.log(
            `✓ [${result.statusCode}] ${result.duration}ms - ${path.basename(result.url)}`
          );
        } else if (result.statusCode === 404) {
          // 404 可能是旧构建的文件，不算失败
          results.notFound++;
          console.log(
            `- [${result.statusCode}] ${result.duration}ms - ${path.basename(result.url)} (旧文件)`
          );
        } else {
          results.failed++;
          console.log(
            `✗ [${result.statusCode}] ${result.duration}ms - ${path.basename(result.url)}`
          );
          results.errors.push(`[${result.statusCode}] ${result.url}`);
        }
      } catch (err) {
        results.failed++;
        console.log(`✗ [ERROR] ${err.error} - ${path.basename(err.url)}`);
        results.errors.push(`[ERROR] ${err.url}: ${err.error}`);
      }
    });

    await Promise.all(promises);
  }

  return results;
}

/**
 * 主函数
 */
async function main() {
  const startTime = Date.now();

  // 获取所有静态文件
  const allFiles = getAllFiles(STATIC_DIR);

  // 将本地文件路径转换为 CDN URL
  const urls = allFiles.map(filePath => {
    const relativePath = path.relative(path.join(process.cwd(), '.next'), filePath);
    // 将 Windows 路径分隔符替换为 URL 分隔符
    const urlPath = relativePath.split(path.sep).join('/');
    return `${CDN_URL}/_next/${urlPath}`;
  });

  console.log(`\n找到 ${urls.length} 个静态文件\n`);

  // 开始预热
  const results = await processBatch(urls, 10);

  // 输出结果统计
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log('\n' + '='.repeat(60));
  console.log('预热完成!');
  console.log('='.repeat(60));
  console.log(`总文件数: ${urls.length}`);
  console.log(`成功 (200): ${results.success}`);
  console.log(`未找到 (404): ${results.notFound}`);
  console.log(`失败: ${results.failed}`);
  console.log(`总耗时: ${totalTime}s`);

  // 如果有错误，输出错误详情
  if (results.errors.length > 0) {
    console.log('\n错误详情:');
    results.errors.forEach(err => console.log(`  ${err}`));
  }

  // 如果有失败的请求（不包括 404），退出码设为 1
  if (results.failed > 0) {
    process.exit(1);
  }
}

// 运行主函数
main().catch(err => {
  console.error('脚本执行失败:', err);
  process.exit(1);
});
