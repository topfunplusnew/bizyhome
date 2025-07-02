"use client"
import { useEffect } from 'react'
import { useRouter, useSearchParams, useParams } from 'next/navigation'
import Cookies from 'js-cookie'
import { encrypt } from '@/utils/encrypt'
import { useToast } from "@/components/ui/use-toast"

export default function OAuthCallbackPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const params = useParams()
    const { toast } = useToast()

    useEffect(() => {
        const handleCallback = async () => {
            const provider = params?.provider as string
            const queryString = searchParams?.toString()

            if (!provider) {
                showErrorAndRedirect('未找到认证提供商信息')
                return
            }

            const response = await fetch(`/api/special/x/v1/auth/${provider}/callback?${queryString}&redirect_uri=${window.location.origin}`, {
                method: 'GET',
                credentials: 'include'
            }).catch(() => {
                showErrorAndRedirect('网络请求失败')
                return null
            })

            if (!response || !response.ok) {
                const errorData = response ? await response.json().catch(() => ({})) : {}
                showErrorAndRedirect(errorData.message || '认证失败')
                return
            }

            const {data} = await response.json().catch(() => {
                showErrorAndRedirect('解析响应数据失败')
                return null
            })

            if (!data) return

            console.log('认证成功:', data)
            if (window.opener) {
                window.opener.postMessage(data, '*')
            }
            const secretKey = data.data[0] ? data.data[0].secretKey : data.data.secret_key

            if (!secretKey) {
                showErrorAndRedirect('未获取到认证信息')
                return
            }

            const authToken = encrypt(secretKey)
            if (location.host.search('location.host') != -1) {
                Cookies.set('auth_token', authToken as string, {
                    expires: 30,
                    domain: '.bizyair.cn'
                })
            } else {
                Cookies.set('auth_token', authToken as string, {
                    expires: 30
                })
            }
            
            router.push('/auth/success')
        }

        const showErrorAndRedirect = (message: string) => {
            console.error('OAuth回调错误:', message)
            router.push(`/auth/failed?message=${encodeURIComponent(message || '未知错误')}`)
        }

        handleCallback()
    }, [router, searchParams, toast, params])

    return null
}