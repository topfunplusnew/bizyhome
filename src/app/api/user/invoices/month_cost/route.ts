import { NextRequest, NextResponse } from 'next/server';
import { AppError, ErrorNoSmg } from '@/lib/errorHandler';
import { apiClient } from '@/lib/apiClient';
import { createResponse, extractArrayData } from '@/lib/routeHandler';

export async function GET(request: NextRequest) {
    // 获取查询参数
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get('month');
    const apiKey = searchParams.get('api_key');
    // 验证月份参数
    if (!month) {
      throw new AppError('INVALID_MONTH_PARAM', 400, '月份参数无效');
    }
    const response = await apiClient.getMonthCost(month, apiKey);
    const data = extractArrayData(response);
    return createResponse(data);
  } 


