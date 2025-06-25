import { NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'
// import { isStringValid } from '@/utils/utils' 


export async function GET(
  req: NextRequest,
  context: any
) {
  try {
    const url = new URL(req.url)
    const params = await context.params;
    const modelId = params?.modelId as string;
    const source = url.searchParams.get('source') as string || 'publicity'
    const { data, error } = await apiClient.getModelDetail(modelId, source)
    console.log(data, error)
    if (error || !data) {
      return NextResponse.json(
        { code: 4040, message: 'Model not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ code: 0, data })
  } catch (err) {
    return NextResponse.json(
      { code: 5000, message: `Internal server error:${err}` },
      { status: 500 }
    )
  }
}


export async function DELETE(
  req: NextRequest,
  context: any
) {
  try {
    // const url = new URL(req.url)
    const params = await context.params;
    const modelId = params?.modelId as string;
    apiClient.setApiKey(req.headers.get('Authorization') as string)
    // const source = url.searchParams.get('source') as string || 'publicity'
    const data = await apiClient.deleteBizyModel(Number(modelId))
    
    
    if (data && data.error && (data.error as any).code == '409') {
      return NextResponse.json({ data: { code: 409, message: '模型已被使用，无法删除' } })
    }

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json(
      { code: 5000, message: `Internal server error:${err}` },
      { status: 500 }
    )
  }
}


export async function PUT(
  req: NextRequest,
  context: any
) {
  apiClient.setApiKey(req.headers.get('Authorization') as string)
  const traceId = crypto.randomUUID();
  
  try {
    // 1. 参数提取和验证
    const params = await context.params;
    const modelId = params?.modelId as string;
    
    // 解析请求体
    const jsonData = await req.json();
    
    const data = await apiClient.updateModel(Number(modelId), jsonData.name, jsonData.type, jsonData.versions)
    
    return NextResponse.json(
      { success: true, data, traceId },
      { status: 200 }
    );


    // // 验证 modelId 是否合法
    // if (!modelId || !Number.isInteger(Number(modelId)) || Number(modelId) <= 0) {
    //   return NextResponse.json(
    //     { code: 4001, message: '无效的模型ID', traceId },
    //     { status: 400 }
    //   );
    // }

    // // 提取 query 参数 clientId
    // const clientId = req.nextUrl.searchParams.get('clientId') || '';
    // if (!isStringValid(clientId)) {
    //   return NextResponse.json(
    //     { code: 4002, message: '无效的客户端ID', traceId },
    //     { status: 400 }
    //   );
    // }

    // // 2. 解析请求体
    // const jsonData = await req.json();

    // // 3. 校验 name 字段
    // if (!jsonData.name || typeof jsonData.name !== 'string' || jsonData.name.includes('/')) {
    //   return NextResponse.json(
    //     { code: 4003, message: '无效的模型名称', traceId },
    //     { status: 400 }
    //   );
    // }

    // // 4. 校验 type 字段
    // if (!jsonData.type || typeof jsonData.type !== 'string') {
    //   return NextResponse.json(
    //     { code: 4004, message: '无效的模型类型', traceId },
    //     { status: 400 }
    //   );
    // }

    // // 5. 校验 versions 字段
    // if (!Array.isArray(jsonData.versions)) {
    //   return NextResponse.json(
    //     { code: 4005, message: '无效的版本列表', traceId },
    //     { status: 400 }
    //   );
    // }

    // const versionNames = new Set<string>();
    // for (const version of jsonData.versions) {
    //   // 检查 version 字段是否合法
    //   if (!version.version || typeof version.version !== 'string' || version.version.includes('/')) {
    //     return NextResponse.json(
    //       { code: 4006, message: '无效的版本名称', traceId },
    //       { status: 400 }
    //     );
    //   }

    //   // 检查 version 是否重复
    //   if (versionNames.has(version.version)) {
    //     return NextResponse.json(
    //       { code: 4007, message: '版本名称重复', traceId },
    //       { status: 400 }
    //     );
    //   }
    //   versionNames.add(version.version);

    //   // 检查 base_model、path 和 sign 字段
    //   for (const field of ['base_model', 'path', 'sign']) {
    //     if (!version[field] || typeof version[field] !== 'string') {
    //       return NextResponse.json(
    //         { code: 4008, message: `无效的版本字段: ${field}`, traceId },
    //         { status: 400 }
    //       );
    //     }
    //   }
    // }

    // // 6. 调用 API 更新模型
    // const { error } = await apiClient.updateModel(
    //   Number(modelId),
    //   jsonData.name,
    //   jsonData.type,
    //   jsonData.versions,
    // );

    // // 7. 错误处理
    // if (error) {
    //   console.error(`[TraceID:${traceId}] 更新模型失败: ${error}`);
    //   return NextResponse.json(
    //     { code: 5001, message: error, traceId },
    //     { status: 500 }
    //   );
    // }

    // // 8. 返回成功响应
    // return NextResponse.json(
    //   { success: true, data: null, traceId },
    //   { status: 200 }
    // );
  } catch (error) {
    console.error(`[TraceID:${traceId}] 更新模型异常: ${error}`);
    return NextResponse.json(
      { code: 5000, message: '服务器内部错误', traceId },
      { status: 500 }
    );
  }
}
