import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const DELETE = withAuth(async (req: NextRequest) => {
  // console.log('退单API路由被调用');
  try {
    const { searchParams } = new URL(req.url);
    const orderNo = searchParams.get('order_no');

    if (!orderNo) {
      return NextResponse.json({
        success: false,
        error: {
          message: '订单号不能为空',
          code: 'INVALID_PARAMS'
        }
      }, { status: 400 });
    }

    // console.log('退单请求:', { orderNo });
    
    const response = await apiClient.cancelOrder(orderNo);
    // console.log('退单API响应:', response);
    
    // 如果响应成功，直接返回数据
    if (response.success) {
      // console.log('退单成功');
      return NextResponse.json({
        success: true,
        message: '退单成功'
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    // console.error('退单API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  
  } catch (error) {
    // console.error('退单API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 