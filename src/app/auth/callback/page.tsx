"use client"
import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Cookies from 'js-cookie'
import { encrypt } from '@/utils/encrypt'
import { useToast } from "@/components/ui/use-toast"
import { clientFetch } from '@/utils/clientFetch'

export default function AuthCallbackPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { toast } = useToast()

    useEffect(() => {
        const handleCallback = async () => {
            const secretKey = searchParams?.get('secretKey')
            const code = searchParams?.get('code')
            const provider = window.location.pathname.split('/')[2] // 从URL路径获取provider
            const isBind = searchParams?.get('bind') === 'true'
            
            if (!secretKey) {
                showErrorAndRedirect('未获取到认证信息')
                return
            }

            // 三方绑定流程
            if (isBind) {
                try {
                    // 绑定三方账号
                    await clientFetch('/x/v1/user/bind_provider', {
                        method: 'POST',
                        body: {
                            provider: provider,
                            provider_user_id: code || secretKey
                        }
                    })       
                 
                               
                    toast({
                        title: "绑定成功",
                        description: `已成功绑定${provider === 'siliconcloud' ? '硅基流动' : '微信'}账号`,
                        className: "bg-green-500/60 text-white border-green-600",
                    })
                    if (window.opener) {
                        window.close()
                    } else {
                        router.push('/')
                    }
                    return
                } catch (error) {
                    console.error('绑定三方账号失败:', error)
                    showErrorAndRedirect('绑定失败，请稍后重试')
                    return
                }
            }

            // 正常登录流程
            if (secretKey) {
                // 加密token并设置cookie
                const authToken = encrypt(secretKey)
                
                // 检查是否有存储在localStorage中的登录天数
                const keepLoginDays = parseInt(localStorage.getItem('keep_login_days') || '1')
                
                Cookies.set('auth_token', authToken as string, {
                    expires: keepLoginDays,
                    secure: window.location.protocol === 'https:'
                })
                
                // 清理localStorage中的临时数据
                localStorage.removeItem('keep_login_days')
                
                // 发送消息到父窗口（如果是弹窗模式）
                if (window.opener) {
                        window.opener.postMessage([{ secretKey }], window.location.origin)
                        window.close()
                        return
                }
                
                // 如果没有父窗口或消息发送失败，直接重定向
                // 判断是移动端还是PC端，根据User-Agent跳转到相应页面
                const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
                const redirectPath = isMobile ? '/wap' : '/'
                router.push(redirectPath)
            }
        }

        // 错误处理和重定向的辅助函数
        const showErrorAndRedirect = (message: string) => {
            console.error('OAuth回调错误:', message)
            toast({
                title: "认证失败",
                description: message || '未知错误',
                variant: "destructive",
            })
            
            // 判断是移动端还是PC端，根据User-Agent跳转到相应页面
            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
            const redirectPath = isMobile ? '/wap/login' : '/pc/login'
            router.push(redirectPath)
        }

        handleCallback()
    }, [router, searchParams, toast])

    return null
} 