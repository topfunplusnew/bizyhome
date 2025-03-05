import { NextResponse } from 'next/server'
import { z } from 'zod'
import { apiClient } from '@/lib/apiClient'
import type { BizyModelCommitRequest } from '@/lib/types'


const syncIntervals = new Map<string, NodeJS.Timeout>()

// WebSocket 客户端管理（简化实现）
const wsClients = new Map<string, WebSocket>()

// 模型提交 Schema
const commitSchema = z.object({
  name: z.string().min(3),
  type: z.enum(['Checkpoint', 'TextualInversion', 'Hypernetwork', 'AestheticGradient']),
  versions: z.array(
    z.object({
      version_name: z.string(),
      file_sha256: z.string().length(64)
    })
  ).min(1)
})

export async function POST(req: Request) {
  try {
    // 验证请求数据
    const body: BizyModelCommitRequest = await req.json()
    const validation = commitSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { code: 4001, message: 'Invalid request data' },
        { status: 400 }
      )
    }

    // 调用提交接口
    const response = await apiClient.commitBizyModel(body)
    const { data, error } = response as { data: { id: string, version_ids: string[] } | undefined, error: any }
    
    if (error || !data) {
      return NextResponse.json(
        { code: 5001, message: 'Model commit failed' },
        { status: 500 }
      )
    }

    // 启动后台同步检查
    const clientId = new URL(req.url).searchParams.get('clientId')
    if (clientId) {
      startSyncCheck(data.id, data.version_ids, clientId)
    }

    return NextResponse.json({ code: 0, data })
  } catch (err) {
    console.error('Model commit error:', err)
    return NextResponse.json(
      { code: 5000, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// 获取模型列表
export async function GET() {
  try {
    const { data, error } = await apiClient.getBizyModels()
    
    if (error || !data) {
      return NextResponse.json(
        { code: 5002, message: 'Failed to fetch models' },
        { status: 500 }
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

// 后台同步检查逻辑
function startSyncCheck(modelId: string, versionIds: string[], clientId: string) {
  const interval = setInterval(async () => {
    try {
      const { data: versions } = await apiClient.getModelVersions(versionIds)
      
      for (const version of versions) {
        if (version.available) {
          const ws = wsClients.get(clientId)
          if (ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              event: 'model-synced',
              data: {
                model_id: modelId,
                version_id: version.id,
                status: 'available'
              }
            }))
          }
        }
      }
    } catch (error) {
      clearInterval(interval)
      syncIntervals.delete(modelId)
      console.error('Sync check error:', error)
    }
  }, 5000)

  syncIntervals.set(modelId, interval)
}
