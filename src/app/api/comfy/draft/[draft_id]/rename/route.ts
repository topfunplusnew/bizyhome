import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function PUT(request: Request, context: any) {
    const params = await context.params;
    const draft_id = params?.draft_id as number;
    const { name } = await request.json()
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.renameComfyDraft(draft_id, name)
    return NextResponse.json({ success: true, data: res })
}
