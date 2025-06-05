import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function POST(request: Request, context: any) {
    const params = await context.params;
    const draft_id = params?.draft_id as number;
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.copyComfyDraft(draft_id)
    return NextResponse.json({ success: true, data: res })
}
