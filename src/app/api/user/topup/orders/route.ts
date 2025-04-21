import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const current = searchParams.get('current') || '1';
    const page_size = searchParams.get('page_size') || '10';
    const status = searchParams.get('status') || '';    
    const response = await apiClient.listPayOrders(
      parseInt(current, 10), 
      parseInt(page_size, 10), 
      status || undefined
    );

    if (response.success && response.data) {
      console.log('返回数据:', response.data);
      return NextResponse.json(response.data);
    }
    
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

    
    const response = await apiClient.cancelOrder(orderNo);
    
    // 如果响应成功，直接返回数据
    if (response.success) {
      // console.log('退单成功');
      return NextResponse.json({
        success: true,
        message: '退单成功'
      });
    }
    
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