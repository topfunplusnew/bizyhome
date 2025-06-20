import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function PUT(request: Request, context: any) {
    const params = await context.params;
    const draft_id = params?.draft_id as number;
    const { content_key, checksum, node_num } = await request.json()
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.saveComfyDraft(draft_id, content_key, checksum, node_num)
    return NextResponse.json(res)
}
