import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const orderNo = searchParams.get('order_no') || '';
    if (!orderNo) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'MISSING_PARAMETER',
          message: '缺少订单号参数'
        }
      }, { status: 400 });
    }

    const response = await apiClient.checkOrderStatus(orderNo);
    // console.log('订单状态API响应:', response);
    
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('订单状态API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  
  } catch (error) {
    console.error('查询订单状态API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
});
