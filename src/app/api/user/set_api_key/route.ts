import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { createResponse, createErrorResponse } from '@/lib/routeHandler';
const host = `${window.location.origin}${window.location.pathname === '/' ? '' : window.location.pathname}`
export const set_api_key = (data: any) =>
  fetch(`${host}/bizyair/set_api_key`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: data
  })
export async function POST(req: NextRequest) {
const host = `${window.location.origin}${window.location.pathname === '/' ? '' : window.location.pathname}`
  try {
    // 获取请求体内容
    const formData = await req.formData();
    const apiKey = formData.get('api_key')?.toString();
    if (!apiKey) {
      return createErrorResponse('API Key不能为空', 'INVALID_API_KEY', null, 400);
    }
    const res = 
        fetch(`${host}/bizyair/set_api_key`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: apiKey
        })
        console.log(res);
    // 设置API Key到客户端
    apiClient.setApiKey(apiKey);
    
    // 创建成功响应
    const response = NextResponse.json({
      success: true,
      data: { message: 'API Key设置成功' },
      timestamp: Date.now()
    }, { status: 200 });
    
    // 设置cookie以保持登录状态
    response.cookies.set('bizyair_api_key', apiKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60, // 30天
      path: '/',
      sameSite: 'strict'
    });

    return response;
  } catch (error) {
    console.error('设置API Key错误:', error);
    return createErrorResponse(
      error instanceof Error ? error.message : '服务器内部错误',
      'INTERNAL_SERVER_ERROR',
      null,
      500
    );
  }
}