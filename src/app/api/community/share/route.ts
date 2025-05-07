import { apiClient } from '@/lib/apiClient'
import { NextResponse } from 'next/server'

// 错误码定义
const ERRNO = {
    INVALID_SHARE_BIZ_ID: 'INVALID_SHARE_BIZ_ID',
    INVALID_SHARE_TYPE: 'INVALID_SHARE_TYPE'
}

// 辅助函数：检查字符串是否有效
function isStringValid(str: string): boolean {
    return typeof str === 'string' && str.trim().length > 0
}

// 错误响应
function ErrResponse(errno: string) {
    return NextResponse.json({ success: false, error: errno }, { status: 400 })
}

// 成功响应
function OKResponse(data: any) {
    return NextResponse.json({ success: true, data })
}

export async function POST(request: Request) {
    try {
        const jsonData = await request.json()

        // 检查 biz_id
        if (!('biz_id' in jsonData)) {
            return ErrResponse(ERRNO.INVALID_SHARE_BIZ_ID)
        }

        const bizId = parseInt(jsonData.biz_id)
        if (!bizId || bizId <= 0) {
            return ErrResponse(ERRNO.INVALID_SHARE_BIZ_ID)
        }

        // 检查 type
        if (!('type' in jsonData)) {
            return ErrResponse(ERRNO.INVALID_SHARE_TYPE)
        }

        if (!isStringValid(jsonData.type) || jsonData.type !== 'bizy_model_version') {
            return ErrResponse(ERRNO.INVALID_SHARE_TYPE)
        }

        // 调用API创建分享
        const response = await apiClient.createShare(jsonData)
        
        if (!response.success) {
            return NextResponse.json(
                { success: false, error: response.error },
                { status: 400 }
            )
        }

        return OKResponse(response.data)
    } catch (error) {
        console.error('Create share error:', error)
        return NextResponse.json(
            { success: false, error: 'Internal Server Error' },
            { status: 500 }
        )
    }
}