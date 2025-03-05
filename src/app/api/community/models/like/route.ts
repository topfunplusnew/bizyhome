import { NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function POST(
  req: NextRequest,
  { params }: { params: { modelVersionId: string } }
) {
  try {
    // 1. 参数提取和验证
    const { modelVersionId } = params
    
    // 参数格式验证
    if (!modelVersionId || !/^\d+$/.test(modelVersionId)) {
      return NextResponse.json(
        { code: 4001, message: '无效的模型版本ID' },
        { status: 400 }
      )
    }

    // 解析请求体
    let requestBody;
    try {
      requestBody = await req.json()
    } catch (e) {
      return NextResponse.json(
        { code: 4002, message: `请求体格式错误${e}` },
        { status: 400 }
      )
    }

    // 校验点赞类型
    const { likeType = 'model_version' } = requestBody
    if (likeType !== 'model_version') {
      return NextResponse.json(
        { code: 4003, message: '不支持的点赞类型' },
        { status: 400 }
      )
    }

    // 2. 调用服务端API
    const { data, error } = await apiClient.toggleUserLike(
      likeType,
      modelVersionId
    )

    // 3. 处理业务错误
    if (error) {
      return NextResponse.json(
        { 
          code:  5001,
          message: '点赞操作失败'
        },
        { status:  500 }
      )
    }

    // 4. 返回标准成功响应
    return NextResponse.json({
      success: true,
      data: data || { liked: true } // 根据实际接口返回调整
    })

  } catch (error) {
    console.error(`[BizyAir] 点赞操作异常: ${error}`)
    return NextResponse.json(
      { code: 5000, message: '服务器内部错误' },
      { status: 500 }
    )
  }
}
