import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const POST = withAuth(async (req: NextRequest) => {
  console.log('支付请求开始处理');
  
  try {
    let product_id;
    let platform;
    // console.log(req,'req-------');
    
      const body = await req.json();
      product_id = body.product_id;
      platform = body.platform;
      console.log('解析到的请求参数:', { product_id, platform });
    if (!product_id || !platform) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'MISSING_PARAMETER',
          message: '缺少产品ID或支付方式参数'
        }
      }, { status: 400 });
    }
    
    console.log('支付产品:', product_id, '支付方式:', platform);
    

  
    // 转发请求到bizyair后端发起支付
    const response = await apiClient.payProduct(product_id, platform);
    console.log('支付API响应:', response);
    
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    console.error('支付API请求失败:', response.error);
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  
  } catch (error) {
    console.error('支付API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 