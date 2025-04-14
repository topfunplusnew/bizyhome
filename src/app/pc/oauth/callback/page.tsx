"use client"
import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Cookies from 'js-cookie'
import { encrypt } from '@/lib/encrypt'
import { useToast } from "@/components/ui/use-toast"

export default function OAuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const secretKey = searchParams.get('secretKey')
        if (!secretKey) {
          throw new Error('未获取到认证信息')
        }

        const authToken = encrypt(secretKey)
        Cookies.set('auth_token', authToken as string, {
          expires: 30,
          Secure: false
        })

        router.push('/')
      } catch (error) {
        console.error('OAuth callback error:', error)
        toast({
          variant: "destructive",
          title: "认证失败",
          description: error instanceof Error ? error.message : '未知错误'
        })
        router.push('/login')
      }
    }

    handleCallback()
  }, [router, searchParams, toast])

  return null
} 