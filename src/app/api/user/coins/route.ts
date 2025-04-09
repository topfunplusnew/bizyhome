import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  // 获取查询参数
  const url = new URL(req.url);
  const expireDays = url.searchParams.get('expire_days') || '0';
  const coinType = url.searchParams.get('coin_type') || '0';
  const current = url.searchParams.get('current') || '1';
  const pageSize = url.searchParams.get('page_size') || '10';

  const params: Record<string, string> = {
    current,
    page_size: pageSize
  };

  // 只有当币种类型大于0时，才添加到查询参数中
  if (coinType && coinType !== '0' && coinType !== 'all') {
    params.coin_type = coinType;
  }

  // 只有当过期天数大于0时，才添加到查询参数中
  if (expireDays && parseInt(expireDays) > 0) {
    params.expire_days = expireDays;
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