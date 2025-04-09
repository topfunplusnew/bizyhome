import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async (req: NextRequest) => {
  console.log('订单状态查询API路由被调用');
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
    console.log('查询订单状态:', orderNo)
    // 订单创建时间（从订单号中提取，假设格式是MOCK_ORDER_时间戳）
    let orderCreationTime = 0;

    const response = await apiClient.checkOrderStatus(orderNo);
    console.log('订单状态API响应:', response);
    
    // 如果响应成功，返回数据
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
