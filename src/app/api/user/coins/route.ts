import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  // 获取查询参数
  const url = new URL(req.url);
  const days = url.searchParams.get('days') || '365';
  const coinType = url.searchParams.get('coin_type') || '';
  const page = url.searchParams.get('page') || '1';
  const pageSize = url.searchParams.get('page_size') || '10';

  const params: Record<string, string> = {
    days,
    page,
    page_size: pageSize
  };

  // 如果指定了币种类型，添加到查询参数中
  if (coinType && coinType !== 'all') {
    params.coin_type = coinType;
  }

  try {
    // 转发请求到bizyair后端获取BZ币列表
    console.log('准备调用apiClient.getCoins()，参数：', params);
    const response = await apiClient.getCoins(params);
    console.log('BZ币列表API响应:', response);
    
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('BZ币列表API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  } catch (error) {
    console.error('获取BZ币列表API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 