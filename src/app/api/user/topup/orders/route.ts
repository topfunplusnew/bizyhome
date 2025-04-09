import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  console.log('充值记录查询API路由被调用');
  try {
    const { searchParams } = new URL(req.url);
    const current = searchParams.get('current') || '1';
    const page_size = searchParams.get('page_size') || '10';
    const status = searchParams.get('status') || '';

    console.log('查询充值记录:', { current, page_size, status });
    
    const response = await apiClient.listPayOrders(
      parseInt(current, 10), 
      parseInt(page_size, 10), 
      status || undefined
    );
    console.log('充值记录API响应:', response);
    
    // 如果响应成功，直接返回数据
    if (response.success && response.data) {
      console.log('返回数据:', response.data);
      return NextResponse.json(response.data);
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('充值记录API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  
  } catch (error) {
    console.error('查询充值记录API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
});

export const DELETE = withAuth(async (req: NextRequest) => {
  console.log('退单API路由被调用');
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

    console.log('退单请求:', { orderNo });
    
    const response = await apiClient.cancelOrder(orderNo);
    console.log('退单API响应:', response);
    
    // 如果响应成功，直接返回数据
    if (response.success) {
      console.log('退单成功');
      return NextResponse.json({
        success: true,
        message: '退单成功'
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('退单API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  
  } catch (error) {
    console.error('退单API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 