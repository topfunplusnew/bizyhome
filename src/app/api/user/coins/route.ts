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

  if (coinType && coinType !== '0' && coinType !== 'all') {
    params.coin_type = coinType;
  }

  if (expireDays && parseInt(expireDays) > 0) {
    params.expire_days = expireDays;
  }

  try {

    const response = await apiClient.getCoins(params);

    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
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