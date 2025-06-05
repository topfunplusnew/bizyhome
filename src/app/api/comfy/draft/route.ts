import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'


export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')
    const current = searchParams.get('current')
    const page_size = searchParams.get('page_size')
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const data = await apiClient.getComfyDraft(name as string, current as string, page_size as string)
    return NextResponse.json({ success: true, data })
}
export async function POST(request: Request) {
    const { name, create_mode, content_key = null, bizy_model_version_id = null } = await request.json()
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.createComfyDraft(name, create_mode, content_key, bizy_model_version_id)
    return NextResponse.json({ success: true, data: res })
}
export async function PUT(request: Request) {
    const { draft_id, name } = await request.json()
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.renameComfyDraft(draft_id, name)
    return NextResponse.json({ success: true, data: res })
}
