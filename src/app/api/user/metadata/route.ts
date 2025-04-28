import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

export const GET = withAuth(async () => {
  try {
    // 转发请求到bizyair后端获取用户元数据
    const response = await apiClient.getUserMetadata();
    console.log(response);
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  } catch (error) {
    console.error('获取用户元数据API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
});

export const PUT = withAuth(async (req: NextRequest) => {
  try {
    // 解析请求体
    const body = await req.json();
    const { name, introduction, avatar } = body;

    // 验证必要字段
    if (!name) {
      return NextResponse.json({
        success: false,
        error: {
          message: '昵称不能为空',
          code: 'INVALID_PARAMS'
        }
      }, { status: 400 });
    }

    // 转发请求到bizyair后端更新用户元数据
    const response = await apiClient.updateUserMetadata({
      name,
      introduction,
      avatar
    });
    
    // 如果响应成功，返回数据
    if (response.success) {
      return NextResponse.json({
        success: true,
        data: response.data
      });
    }
    
    // 如果响应失败，返回错误信息
    const errorStatus = response.error instanceof ErrorNoSmg ? response.error.code : 500;
    return NextResponse.json({
      success: false,
      error: response.error
    }, { status: errorStatus });
  } catch (error) {
    console.error('更新用户元数据API错误:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : '服务器内部错误',
        code: 'INTERNAL_SERVER_ERROR'
      }
    }, { status: 500 });
  }
}); 