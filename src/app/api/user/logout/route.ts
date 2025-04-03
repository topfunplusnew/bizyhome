import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';
import { cookies } from 'next/headers';

export const POST = withAuth(async (req: NextRequest) => {
  try {
    // 转发请求到bizyair后端进行登出
    const response = await apiClient.logout();
    
    // 创建响应对象
    let resp;
    
    // 如果响应成功，返回数据
    if (response.success) {
      resp = NextResponse.json({
        success: true,
        data: response.data
      });
    } else {
      // 如果响应失败，返回错误信息，但仍然清除cookie
      const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
      resp = NextResponse.json({
        success: false,
        error: response.error
      }, { status: errorStatus });
    }
    
    // 设置清除cookie的响应头
    resp.cookies.delete('auth_token');
    return resp;
  } catch (error) {
    console.error('登出API错误:', error);
    
    // 创建错误响应并清除cookie
    const resp = NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
    
    resp.cookies.delete('auth_token');
    return resp;
  }
}); 