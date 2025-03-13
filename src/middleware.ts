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