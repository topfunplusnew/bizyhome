import Cookies from 'js-cookie';
import { redirect } from 'next/navigation';
// import { toast } from "@/hooks/use-toast" 
const host = 'http://localhost:3000/api';
interface Options {
  method?: string;
  param?: any;
  body?: any;
  headers?: any;
  credentials?: RequestCredentials;
}

export async function clientFetch(url: string, options?: Options): Promise<any> {
  options = options || {};
  options.method = options.method || 'GET';
  if (options.param) {
    url += `?${new URLSearchParams(options.param).toString()}`;
    delete options.param;
  }
  if (options.body) {
    options.body = JSON.stringify(options.body);
  }
  options.credentials = 'include'
  options.headers = options.headers || {};
  const authToken = Cookies.get('auth_token');
  if (authToken) {
    options.headers['Authorization'] = `Bearer ${authToken}`;
  }
  const response = await fetch(`${host}${url}`, options);
  if (!response.ok) {
    console.log('请求失败')
    return {
      status: response.status,
      statusText: response
    }
  }
  const data = await response.json();
  if (data && data.data && data.data.code == '401') {
    // window.location.href = '/home'; // 重定向到登录页面
  }
  return data;
}