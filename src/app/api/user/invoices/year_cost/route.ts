import { NextRequest } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth, createResponse, extractArrayData } from '@/lib/routeHandler';
import { AppError } from '@/lib/errorHandler';
import { cookies } from 'next/headers';

async function handler(request: NextRequest) {
  // 获取查询参数
  const searchParams = request.nextUrl.searchParams;
  const year = searchParams.get('year') || '';
  const apiKey = searchParams.get('api_key') || undefined;
  
  if (!year) {
    console.warn('年份参数缺失');
    throw new AppError('INVALID_YEAR_PARAM', 400, '年份参数无效');
  }

  const response = await apiClient.getYearCost(year, apiKey);

  const data = extractArrayData(response);

  return createResponse(data);
}

export const GET = withAuth(handler); 