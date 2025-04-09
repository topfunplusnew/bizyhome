import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  try {

    const response = await apiClient.getProducts();
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('产品列表API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  } catch (error) {
    console.error('获取产品列表API错误:', error)
    
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
});
