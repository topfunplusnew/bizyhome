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
            // 从路由参数中获取provider
            const provider = params?.provider as string
            const queryString = searchParams?.toString()

            if (!provider) {
                showErrorAndRedirect('未找到认证提供商信息')
                return
            }

            // 发送请求到API获取认证信息
            const response = await fetch(`/api/x/v1/auth/${provider}/callback?${queryString}`, {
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

            const data = await response.json().catch(() => {
                showErrorAndRedirect('解析响应数据失败')
                return null
            })

            if (!data) return

            console.log('认证成功:', data)
            if (window.opener) {
                window.opener.postMessage(data.data.data, '*')
            }
            // 获取secretKey
            const secretKey = data.data.data[0] ? data.data.data[0].secretKey : data.data.data.secret_key

            if (!secretKey) {
                showErrorAndRedirect('未获取到认证信息')
                return
            }

            // 加密token并设置cookie
            const authToken = encrypt(secretKey)
            Cookies.set('bizy_secret_key', secretKey, {
                expires: 30,
                domain: '.bizyair.cn'
            })
            Cookies.set('auth_token', authToken as string, {
                expires: 30,
                domain: '.bizyair.cn'
            })
            // 跳转到登录成功页面，而不是直接跳转到首页
            router.push('/auth/success')
        }

        // 错误处理和重定向的辅助函数
        const showErrorAndRedirect = (message: string) => {
            console.error('OAuth回调错误:', message)
            // 跳转到登录失败页面，并传递错误信息
            router.push(`/auth/failed?message=${encodeURIComponent(message || '未知错误')}`)
        }

        handleCallback()
    }, [router, searchParams, toast, params])

    return null
}