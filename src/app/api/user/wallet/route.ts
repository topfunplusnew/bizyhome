import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  console.log('钱包API路由被调用');
  try {
    // 打印环境变量
    console.log('API基础URL_X:', process.env.NEXT_PUBLIC_API_BASE_URL_X);
    
    // 转发请求到bizyair后端获取钱包信息
    console.log('准备调用apiClient.getWallet()');
    const response = await apiClient.getWallet();
    console.log('钱包API响应:', response);
    
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('钱包API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  } catch (error) {
    console.error('获取钱包信息API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 