import { NextRequest, NextResponse } from 'next/server';

// 测试环境变量和可能的API端点
export async function GET(req: NextRequest) {
  // 收集环境变量信息
  const envVariables = {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_API_BASE_URL_X: process.env.NEXT_PUBLIC_API_BASE_URL_X,
    NEXT_PUBLIC_BIZYAIR_PRODUCTION_TEST: process.env.NEXT_PUBLIC_BIZYAIR_PRODUCTION_TEST,
    NODE_ENV: process.env.NODE_ENV,
  };

  // 生成可能的API端点
  const baseX = process.env.NEXT_PUBLIC_API_BASE_URL_X || 'https://bizyair-api.siliconflow.cn/x/v1';
  const baseY = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.bizyair.cn/y/v1';
  
  const possibleEndpoints = {
    userEndpoints: [
      `${baseX}/user/info`,
      `${baseX}/user/metadata`,
      `${baseX}/user/wallet`,
      `${baseX}/user/coins`,
      `${baseX}/user/logout`,
    ],
    billingEndpoints: [
      `${baseY}/invoices/year_cost`,
      `${baseY}/invoices/month_cost`,
      `${baseY}/invoices/day_cost`,
      `${baseY}/invoices/recent_cost`,
    ],
    alternativeUserEndpoints: [
      `https://bizyair-api.siliconflow.cn/x/v1/user/wallet`,
      `https://api.bizyair.cn/x/v1/user/wallet`,
      baseX.replace('/x/v1', '') + '/user/wallet',
    ]
  };

  return NextResponse.json({
    envVariables,
    possibleEndpoints,
    requestHeaders: Object.fromEntries([...req.headers]),
  });
} 