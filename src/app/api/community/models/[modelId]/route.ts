import { NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'


export async function GET(
  req: NextRequest,
  context: { params?: Record<string, string | undefined> }
) {
  try {
    const url = new URL(req.url)
    const params = await context.params;
    const modelId = params?.modelId as string;
    const source = url.searchParams.get('source') as string || 'publicity'
    const { data, error } = await apiClient.getModelDetail(modelId, source)
    
    if (error || !data) {
      return NextResponse.json(
        { code: 4040, message: 'Model not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ code: 0, data })
  } catch (err) {
    return NextResponse.json(
      { code: 5000, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
