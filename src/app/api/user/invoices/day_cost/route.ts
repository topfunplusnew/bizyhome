import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';

export async function GET(request: NextRequest) {
  try {
    // 获取查询参数
    const searchParams = request.nextUrl.searchParams;
    const day = searchParams.get('day') || '';
    const apiKey = searchParams.get('api_key') || undefined;

    // 验证日期参数
    if (!day || !day.match(/^\d{4}-\d{2}-\d{2}$/)) {
      console.warn('日期参数无效:', day);
      return NextResponse.json({
        success: false,
        error: {
          code: 1002,
          message: 'INVALID_DAY_PARAM',
          any: '日期参数无效，应为 YYYY-MM-DD 格式'
        }
      }, { status: 400 });
    }
    // 调用API客户端
    const response = await apiClient.getDayCost(day, apiKey);
    
    console.log('apiClient响应:', response);
    
    if (!response.success || response.error) {
      // 直接返回错误，让前端处理
      return NextResponse.json({
        success: false,
        error: {
          code: 500,
          message: 'API_REQUEST_FAILED',
          any: '无法获取日度账单数据，请确保API Key正确'
        }
      }, { status: 500 });
    }

    // 确保数据格式正确
    const data = response.data?.data || response.data || [];
    
    // 返回成功响应
    return NextResponse.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('获取日度账单失败:', error);
    // 返回错误响应
    return NextResponse.json({
      success: false,
      error: {
        code: 500,
        message: 'INTERNAL_SERVER_ERROR',
        any: '服务器内部错误'
      }
    }, { status: 500 });
  }
} 