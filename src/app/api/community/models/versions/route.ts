    // app/api/community/models/versions/[modelVersionId]/workflow_json/[sign]/route.ts
    import { NextRequest, NextResponse } from 'next/server'
    import { apiClient } from '@/lib/apiClient'
    import crypto from 'crypto'
    
    export async function GET(
      req: NextRequest,
      { params }: { params: { modelVersionId: string; sign: string } }
    ) {
      const startTime = Date.now()
      const traceId = crypto.randomUUID()
      
      try {
        // 1. 参数验证
        const { modelVersionId, sign } = params
    
        // 验证模型版本ID
        if (!/^\d+$/.test(modelVersionId) || Number(modelVersionId) <= 0) {
          return NextResponse.json(
            { code: 4001, message: '无效的模型版本ID' },
            { status: 400 }
          )
        }
    
        // 验证签名参数
        if (!sign || sign.length < 8) {
          return NextResponse.json(
            { code: 4002, message: '无效的文件签名' },
            { status: 400 }
          )
        }
    
        // 2. 获取下载URL
        const { data: urlData, error } = await apiClient.getDownloadUrl(sign, Number(modelVersionId))
    
        if (error || !urlData?.data?.url) {
          console.error(`[TraceID:${traceId}] 获取下载URL失败: ${error}`)
          return NextResponse.json(
            { code: 5001, message: '无法获取下载地址' },
            { status: 500 }
          )
        }
    
        // 3. 下载工作流JSON
        const fileResponse = await fetch(urlData.data.url)
        
        if (!fileResponse.ok) {
          console.error(`[TraceID:${traceId}] 下载文件失败: ${fileResponse.statusText}`)
          return NextResponse.json(
            { code: 5002, message: '获取工作流文件失败' },
            { status: 502 }
          )
        }
    
        // 4. 返回JSON内容
        const jsonContent = await fileResponse.json()
        
        const response = NextResponse.json({
          success: true,
          data: jsonContent
        })
    
        // 5. 添加安全头和追踪信息
        response.headers.set('X-Content-Type-Options', 'nosniff')
        response.headers.set('X-Trace-ID', traceId)
        response.headers.set('Cache-Control', 'public, max-age=300')
    
        return response
    
      } catch (error) {
        console.error(`[TraceID:${traceId}] 工作流获取异常: ${error}`)
        return NextResponse.json(
          { code: 5000, message: '服务器内部错误' },
          { status: 500 }
        )
      } finally {
        // 性能日志记录
        const duration = Date.now() - startTime
        console.log(`[Perf] GET workflow_json ${duration}ms`)
      }
    }