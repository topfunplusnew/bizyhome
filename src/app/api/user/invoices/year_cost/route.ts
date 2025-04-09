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
  
  // 验证年份参数
  if (!year) {
    console.warn('年份参数缺失');
    throw new AppError('INVALID_YEAR_PARAM', 400, '年份参数无效');
  }

  // 调用API客户端
  console.log(`调用apiClient.getYearCost(${year})${apiKey ? ' 携带API Key' : ''}`);
  const response = await apiClient.getYearCost(year, apiKey);
  // headers: {
  //   'Authorization': `Bearer ${token}`
  // }
  console.log('apiClient响应:', response);
  
  // 提取并处理数据
  const data = extractArrayData(response);
  
  // 返回成功响应
  return createResponse(data);
}

export const GET = withAuth(handler); 