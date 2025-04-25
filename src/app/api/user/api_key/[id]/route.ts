import { NextRequest } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { createResponse, createErrorResponse, withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

// 删除API密钥
export const DELETE = withAuth(async (req: NextRequest, context: any) => {
  try {
    const params = await context.params;
    const id = params.id;
    
    if (!id) {
      return createErrorResponse('API密钥ID不能为空', 'MISSING_API_KEY_ID', null, 400);
    }

    const response = await apiClient.deleteApiKey(id);
    
    if (response.success) {
      return createResponse({ success: true });
    } else {
      // 判断错误类型并提取code
      const errorCode = response.error instanceof ErrorNoSmg 
        ? response.error.code 
        : 'DELETE_API_KEY_ERROR';
      
      return createErrorResponse(
        '删除API密钥失败',
        errorCode,
        response.error,
        500
      );
    }
  } catch (error) {
    console.error('删除API密钥错误:', error);
    return createErrorResponse(
      error instanceof Error ? error.message : '删除API密钥失败',
      'DELETE_API_KEY_ERROR',
      null,
      500
    );
  }
}); 