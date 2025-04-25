// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
// import jwt from "jsonwebtoken";

// const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const RATE_LIMIT = new Map<string, number>();

// 验证 JWT 令牌
// function verifyToken(token: string): boolean {
//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);
//     return !!decoded;
//   } catch (error) {
//     console.error("Token verification failed:", error);
//     return false;
//   }
// }

// CORS头部配置
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Access-Control-Max-Age': '86400',
};

export async function middleware(request: NextRequest) {
  // 获取客户端 IP 地址
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

  // 速率限制
  if (RATE_LIMIT.has(ip)) {
    const count = RATE_LIMIT.get(ip)!;
    // if (count > 10000) {
    //   return new NextResponse("Too Many Requests", { status: 429 });
    // }
    RATE_LIMIT.set(ip, count + 1);
  } else {
    RATE_LIMIT.set(ip, 1);
  }

  // 处理API请求的CORS
  if (request.nextUrl.pathname.startsWith('/api')) {
    // 处理OPTIONS预检请求
    if (request.method === 'OPTIONS') {
      return NextResponse.json({}, { headers: corsHeaders });
    }
    
    // 为其他API请求添加CORS头部
    const response = NextResponse.next();
    Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
    return response;
  }

  // 检测移动设备
  const userAgent = request.headers.get('user-agent') || '';
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  
  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  
  // 移除路径中的/pc或/wap，如果是直接访问这些路径
  if ((pathname.startsWith('/pc/') && pathname !== '/pc/' && pathname !== '/pc') || 
      (pathname.startsWith('/wap/') && pathname !== '/wap/' && pathname !== '/wap')) {
    // 只有对具体页面才进行重定向，例如/pc/home -> /home
    const newPath = pathname.replace(/^\/(pc|wap)/, '');
    if (newPath && newPath !== '/') {
      url.pathname = newPath;
      return NextResponse.redirect(url);
    }
  }
  
  // 处理常规路径访问
  if (
    !pathname.startsWith('/_next') && 
    !pathname.startsWith('/api') && 
    !pathname.includes('.')
  ) {
    // 根据设备类型内部重写URL，但不改变地址栏
    const internalUrl = request.nextUrl.clone();
    if (isMobile) {
      internalUrl.pathname = `/wap${pathname === '/' ? '' : pathname}`;
    } else {
      internalUrl.pathname = `/pc${pathname === '/' ? '' : pathname}`;
    }
    return NextResponse.rewrite(internalUrl);
  }

  // API 鉴权
  // if (request.nextUrl.pathname.startsWith("/api/v1")) {
  //   const authHeader = request.headers.get("Authorization");
  //   if (!authHeader?.startsWith("Bearer ")) {
  //     return new NextResponse("Unauthorized", { status: 401 });
  //   }

  //   const token = authHeader.split(" ")[1];
  //   if (!verifyToken(token)) {
  //     return new NextResponse("Invalid Token", { status: 403 });
  //   }
  // }

  return NextResponse.next();
}

// 定时清理计数器
setInterval(() => {
  RATE_LIMIT.clear();
}, 60 * 1000);

export const config = {
  matcher: [
    /*
     * 匹配所有路径，但排除:
     * - api路由 (/api/*)
     * - 静态文件 (如 /static/*)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};