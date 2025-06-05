import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function DELETE(request: Request, context: any) {
    const params = await context.params;
    const draft_id = params?.draft_id as number;

    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.deleteComfyDraft(draft_id)
    return NextResponse.json({ success: true, data: res })
}
