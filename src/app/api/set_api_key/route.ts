import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    // 从请求体中获取API Key
    const formData = await req.formData();
    const apiKey = formData.get('api_key') as string;
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: {
          message: '缺少API Key',
          code: 'MISSING_API_KEY'
        }
      }, { status: 400 });
    }
    
    // 转发请求到bizyair后端
    const response = await apiClient.setApiKeyToServer(apiKey);
    
    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({
        success: false,
        error: errorData
      }, { status: response.status });
    }
    
    // 在成功时设置API Key
    apiClient.setApiKey(apiKey);
    
    // 设置客户端cookie，用于认证
    const responseData = await response.json();
    const resp = NextResponse.json({
      success: true,
      data: responseData
    });
    
    // 如果后端返回了token，设置到cookies中
    if (responseData && responseData.data && responseData.data.token) {
      resp.cookies.set('auth_token', responseData.data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/'
      });
    }
    
    return resp;
  } catch (error) {
    console.error('设置API Key错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
} 