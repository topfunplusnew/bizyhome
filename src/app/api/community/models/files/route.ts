import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';

export async function GET(
  req: NextRequest,
  { params }: { params: { shareId: string } }
) {
  const startTime = Date.now();
  const traceId = crypto.randomUUID();

  try {
    // 1. 参数验证
    const { shareId } = params;

    // 验证 shareId 是否有效
    if (!shareId || !isStringValid(shareId)) {
      return NextResponse.json(
        { code: 4001, message: '无效的分享ID', traceId },
        { status: 400 }
      );
    }

    // 2. 提取查询参数
    const queryParams = req.nextUrl.searchParams;
    const payload: Record<string, string> = {};

    const validQueryParams = ['type', 'name', 'ext_name'];
    validQueryParams.forEach((param) => {
      if (queryParams.has(param) && queryParams.get(param)) {
        payload[param] = queryParams.get(param)!;
      }
    });

    // 3. 调用 API 获取模型文件列表
    const response = await apiClient.getShareModelFiles(shareId, payload);

    // 4. 处理 API 响应
    if (response.error) {
      console.error(`[TraceID:${traceId}] 获取模型文件失败: ${response.error}`);
      return NextResponse.json(
        { code: 5001, message: response.error, traceId },
        { status: 500 }
      );
    }

    // 5. 返回成功响应
    return NextResponse.json(
      { success: true, data: response.data, traceId },
      {
        status: 200,
        headers: {
          'X-Trace-ID': traceId,
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      }
    );
  } catch (error) {
    console.error(`[TraceID:${traceId}] 获取模型文件异常: ${error}`);
    return NextResponse.json(
      { code: 5000, message: '服务器内部错误', traceId },
      { status: 500 }
    );
  } finally {
    // 性能日志记录
    const duration = Date.now() - startTime;
    console.log(`[Perf] GET share_model_files ${duration}ms`);
  }
}

// 辅助函数：验证字符串是否有效
function isStringValid(str: string): boolean {
  return str.trim().length > 0;
}
