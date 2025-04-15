import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { AppError } from '@/lib/errorHandler';
import { createResponse, extractArrayData } from '@/lib/routeHandler';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const day = searchParams.get('day') || '';
    const apiKey = searchParams.get('api_key') || undefined;
    // 验证日期参数
    if (!day) {
      throw new AppError('INVALID_DAY_PARAM', 400, '日期参数无效');
    }
    const response = await apiClient.getDayCost(day, apiKey);
    
    const data = extractArrayData(response);
    // 返回成功响应
    return createResponse(data);
  } 
