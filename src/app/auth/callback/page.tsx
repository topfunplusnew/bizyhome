"use client"
import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Cookies from 'js-cookie'
import { encrypt } from '@/utils/encrypt'
import { useToast } from "@/components/ui/use-toast"

export default function SiliconCloudCallbackPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { toast } = useToast()

    useEffect(() => {
        const handleCallback = async () => {
            const secretKey = searchParams?.get('secretKey')
            
            if (!secretKey) {
                showErrorAndRedirect('未获取到认证信息')
                return
            }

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
                try {
                    window.opener.postMessage([{ secretKey }], window.location.origin)
                    window.close()
                    return
                } catch (e) {
                    console.error('无法发送消息到父窗口:', e)
                }
            }
            
            // 如果没有父窗口或消息发送失败，直接重定向
            // 判断是移动端还是PC端，根据User-Agent跳转到相应页面
            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
            const redirectPath = isMobile ? '/wap' : '/'
            router.push(redirectPath)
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