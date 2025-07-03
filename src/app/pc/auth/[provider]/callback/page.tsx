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
            console.log(queryString,'queryString---------------');
            if (!provider) {
                showErrorAndRedirect('未找到认证提供商信息')
                return
            }
            

            const isBind = localStorage.getItem('oauth_is_bind') === 'true';
            const userId = localStorage.getItem('oauth_user_id'); 
            //如果是绑定流程，添加bind和userId参数
            let url = `/api/special/x/v1/auth/${provider}/callback?${queryString}&redirect_uri=${window.location.origin}`;
            if (isBind && userId) {
                url += `&bind=true&user_id=${userId}`;
            }
            console.log(url,'url---------------');
            
            console.log('当前API根地址---------------:', process.env.NEXT_PUBLIC_API_URL)
            console.log('OAuth callback 请求地址:', url)
            const response = await fetch(url, {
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

            console.log('认证成功数据:', data)
            if (data.is_bind || data.bind_success) {
                // 绑定成功，清除localStorage
                const isSwitch = localStorage.getItem('oauth_is_switch') === 'true';
                localStorage.removeItem('oauth_is_bind');
                localStorage.removeItem('oauth_user_id');
                localStorage.removeItem('oauth_is_switch');
                toast({
                    title: isSwitch ? "切换成功" : "绑定成功",
                    description: isSwitch ? "三方账号切换成功" : "三方账号绑定成功",
                    className: "bg-green-500/60 text-white border-green-600",
                });
                // 返回到之前的页面
                const preAuthUrl = localStorage.getItem('pre_auth_url');
                if (preAuthUrl) {
                    localStorage.removeItem('pre_auth_url');
                    window.location.href = preAuthUrl;
                } else {
                    window.history.back(); 
                }
                return;
            }
            
            console.log('认证成功22222:', data)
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