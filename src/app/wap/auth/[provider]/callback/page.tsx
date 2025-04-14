"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";

export default function AuthCallback() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [authResult, setAuthResult] = useState<string>("");
  const [userInfo, setUserInfo] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [debug, setDebug] = useState<string>("");
  
  const provider = params.provider as string;
  const code = searchParams.get("code");

  // 手动设置Cookie的辅助函数（用于开发环境或特定情况）
  const manuallySetCookies = (token: string) => {
    try {
      Cookies.set('session', token, { path: '/' });
      Cookies.set('auth_token', token, { path: '/' });
      Cookies.set('bearer_token', token, { path: '/' });
      setDebug(prev => prev + "\n手动设置Cookie成功");
    } catch (e) {
      console.error("手动设置Cookie失败:", e);
      setDebug(prev => prev + "\n手动设置Cookie失败: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  useEffect(() => {
    if (!code) {
      setStatus("error");
      setErrorMessage("缺少认证代码(code)参数");
      return;
    }
    
    const handleAuth = async () => {
      setDebug("开始处理认证回调...");
      try {
        // 发送认证回调请求
        const response = await fetch(`/api/x/v1/auth/${provider}/callback?code=${code}`, {
          method: "GET",
          credentials: "include" // 确保Cookie被发送和接收
        });

        if (!response.ok) {
          const errorData = await response.json();
          setStatus("error");
          setErrorMessage(errorData.message || "认证请求失败");
          setDebug(prev => prev + "\n认证请求失败: " + JSON.stringify(errorData));
          return;
        }

        // 处理成功响应
        const data = await response.json();
        setAuthResult(JSON.stringify(data, null, 2));
        setDebug(prev => prev + "\n认证成功，准备获取用户信息");
        
        // 等待一秒钟让浏览器处理Cookie
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 记录Cookie信息用于调试
        const allCookies = Cookies.get();
        setDebug(prev => prev + "\n当前Cookie: " + Object.keys(allCookies).join(", "));
        
        // 提取token
        let token = '';
        if (data.data && data.data.secret_key) {
          token = data.data.secret_key;
        } else if (data.token) {
          token = data.token;
        } else if (data.secret_key) {
          token = data.secret_key;
        }
        
        if (token) {
          setDebug(prev => prev + "\n找到token: " + token.substring(0, 10) + "...");
          
          // 检查Cookie是否已设置
          const sessionCookie = Cookies.get('session');
          const authTokenCookie = Cookies.get('auth_token');
          
          if (!sessionCookie && !authTokenCookie) {
            setDebug(prev => prev + "\nCookie未设置，手动设置中...");
            manuallySetCookies(token);
          }
        } else {
          setDebug(prev => prev + "\n未找到token");
        }
        
        // 获取用户信息
        await getUserInfo(token);
      } catch (error) {
        console.error("认证处理错误:", error);
        setStatus("error");
        setErrorMessage(`请求错误: ${error instanceof Error ? error.message : String(error)}`);
        setDebug(prev => prev + "\n处理错误: " + (error instanceof Error ? error.message : String(error)));
      }
    };

    const getUserInfo = async (token: string) => {
      try {
        setDebug(prev => prev + "\n开始获取用户信息");
        
        // 检查有无token或Cookie
        const hasCookie = Cookies.get('session') || Cookies.get('auth_token') || Cookies.get('bearer_token');
        if (!token && !hasCookie) {
          throw new Error("无法获取认证令牌，请重新登录");
        }

        // 构建请求头
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };
        
        // 如果有token，添加到请求头
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
          setDebug(prev => prev + "\n使用令牌请求用户信息");
        } else {
          setDebug(prev => prev + "\n使用Cookie请求用户信息");
        }
        
        // 请求用户信息
        const infoResponse = await fetch("/api/x/v1/user/info", {
          method: "GET",
          credentials: "include", // 确保Cookie被发送
          headers
        });
        
        if (infoResponse.ok) {
          const userInfoData = await infoResponse.json();
          setUserInfo(JSON.stringify(userInfoData, null, 2));
          setDebug(prev => prev + "\n用户信息获取成功");
          setStatus("success");
          
          // 如果一切成功，可以考虑延迟跳转到首页
          setTimeout(() => {
            router.push("/");
          }, 3000);
        } else {
          let errorInfo;
          try {
            errorInfo = await infoResponse.json();
          } catch (e) {
            errorInfo = { message: "解析错误响应失败" };
          }
          
          setDebug(prev => prev + "\n获取用户信息失败: " + JSON.stringify(errorInfo));
          
          // 特殊处理401错误 - 清除Cookie并重定向到登录页
          if (infoResponse.status === 401) {
            setDebug(prev => prev + "\n401未授权，尝试清除Cookie");
            // 清除所有可能的认证Cookie
            ["session", "auth_token", "bearer_token", "token"].forEach(cookieName => {
              Cookies.remove(cookieName);
            });
            
            setStatus("error");
            setErrorMessage(errorInfo.message || "会话无效或已过期，请重新登录");
            
            return;
          }
          
          setErrorMessage(errorInfo.message || "获取用户信息失败");
          setStatus("error");
        }
      } catch (infoError) {
        console.error("获取用户信息请求错误:", infoError);
        setErrorMessage(`获取用户信息错误: ${infoError instanceof Error ? infoError.message : String(infoError)}`);
        setStatus("error");
        setDebug(prev => prev + "\n获取用户信息出错: " + (infoError instanceof Error ? infoError.message : String(infoError)));
      }
    };

    handleAuth();
  }, [code, provider, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      {status === "loading" && (
        <div className="flex flex-col items-center text-center">
          <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">正在处理{provider}认证...</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">请稍候...</p>
          <div className="mt-5 w-10 h-10 border-t-4 border-blue-500 rounded-full animate-spin"></div>
          
          {/* 开发环境调试信息 */}
          {process.env.NODE_ENV !== 'production' && debug && (
            <div className="mt-6 w-full text-left p-3 bg-gray-800 text-green-400 rounded-lg overflow-auto text-xs">
              <h3 className="text-sm font-mono mb-1">调试信息:</h3>
              <pre className="whitespace-pre-wrap text-xs font-mono">
                {debug}
              </pre>
            </div>
          )}
        </div>
      )}

      {status === "success" && (
        <div className="flex flex-col items-center w-full">
          <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">认证成功！</h2>
          
          {authResult && (
            <div className="mb-5 w-full overflow-auto text-left p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm">
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">认证结果：</h3>
              <pre className="whitespace-pre-wrap break-words text-xs text-gray-700 dark:text-gray-300">
                {authResult}
              </pre>
            </div>
          )}
          
          {userInfo && (
            <div className="mt-5 w-full overflow-auto text-left p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm">
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">用户信息：</h3>
              <pre className="whitespace-pre-wrap break-words text-xs text-gray-700 dark:text-gray-300">
                {userInfo}
              </pre>
            </div>
          )}
          
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">正在跳转回首页...</p>
          
          <button 
            onClick={() => router.push("/")} 
            className="mt-6 px-5 py-2 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700 transition-colors w-full max-w-xs"
          >
            立即返回首页
          </button>
          
          {/* 开发环境调试信息 */}
          {process.env.NODE_ENV !== 'production' && debug && (
            <div className="mt-6 w-full text-left p-3 bg-gray-800 text-green-400 rounded-lg overflow-auto text-xs">
              <h3 className="text-sm font-mono mb-1">调试信息:</h3>
              <pre className="whitespace-pre-wrap text-xs font-mono">
                {debug}
              </pre>
            </div>
          )}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">认证失败</h2>
          <div className="p-3 mb-5 w-full bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded-lg text-sm">
            <p>{errorMessage}</p>
          </div>
          
          <div className="flex gap-3 w-full max-w-xs">
            <button 
              onClick={() => router.push("/")} 
              className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700 transition-colors"
            >
              返回首页
            </button>
            
            <button 
              onClick={() => router.push("/login")} 
              className="flex-1 px-4 py-2 bg-gray-600 text-white text-sm rounded-full hover:bg-gray-700 transition-colors"
            >
              重新登录
            </button>
          </div>
          
          {/* 开发环境调试信息 */}
          {process.env.NODE_ENV !== 'production' && debug && (
            <div className="mt-6 w-full text-left p-3 bg-gray-800 text-green-400 rounded-lg overflow-auto text-xs">
              <h3 className="text-sm font-mono mb-1">调试信息:</h3>
              <pre className="whitespace-pre-wrap text-xs font-mono">
                {debug}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 