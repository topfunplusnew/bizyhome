import { NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function DELETE(
  req: NextRequest,
  { params }: { params: { modelVersionId: string } }
) {
  try {
    // 1. 参数提取和验证
    const { modelVersionId } = params
    if (!modelVersionId || !Number.isInteger(Number(modelVersionId))) {
      return NextResponse.json(
        { code: 4040, message: 'Model not found' },
        { status: 404 }
      )
    }

    // 2. 调用API客户端
    const { data, error } = await apiClient.unforkModelVersion(Number(modelVersionId))

    // 3. 错误处理
    if (error || !data) {
      return NextResponse.json(
        { code: 5000, message: 'Internal server error' },
        { status: 500 }
      )
    }

    // 4. 返回成功响应
    return NextResponse.json({
      success: true,
      data: null
    })

  } catch (error) {
    console.error(`[BizyAir] Fail to unfork model version: ${error}`)
    return NextResponse.json(
      { code: 5000, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
export async function POST(
  req: NextRequest,
  { params }: { params: { model_version_id: string } }
) {
  const startTime = Date.now();
  const traceId = crypto.randomUUID();

  try {
    // 1. 参数验证
    const { model_version_id } = params;

    // 验证 model_version_id 是否有效
    if (!model_version_id || !/^\d+$/.test(model_version_id)) {
      return NextResponse.json(
        { code: 4001, message: '无效的模型版本ID', traceId },
        { status: 400 }
      );
    }

    // 2. 调用 API fork 模型版本
    const versionId = parseInt(model_version_id, 10);
    const response = await apiClient.forkModelVersion(versionId);

    // 3. 处理 API 响应
    if (response.error) {
      console.error(`[TraceID:${traceId}] Fork 模型版本失败: ${response.error}`);
      return NextResponse.json(
        { code: 5001, message: response.error, traceId },
        { status: 500 }
      );
    }

    // 4. 返回成功响应
    return NextResponse.json(
      { success: true, data: null, traceId },
      {
        status: 200,
        headers: {
          'X-Trace-ID': traceId,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      }
    );
  } catch (error) {
    console.error(`[TraceID:${traceId}] Fork 模型版本异常: ${error}`);
    return NextResponse.json(
      { code: 5000, message: '服务器内部错误', traceId },
      { status: 500 }
    );
  } finally {
    // 性能日志记录
    const duration = Date.now() - startTime;
    console.log(`[Perf] POST fork_model_version ${duration}ms`);
  }
}
