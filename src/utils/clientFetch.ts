import Cookies from 'js-cookie';
// import { toast } from "@/hooks/use-toast" 

const witeList = [
  '/user/metadata'
]
// 获取host的函数
const getHost = () => {
  return `${window.location.origin}/api`;
};

interface Options {
  method?: string;
  param?: any;
  body?: any;
  headers?: any;
  credentials?: RequestCredentials;
  type?: 'json' | 'stream';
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
  
  // 使用getHost函数
  const host = getHost();
  const response = await fetch(`${host}${url}`, options);
  if (!response.ok) {
    console.log('请求失败')
    return {
      status: response.status,
      statusText: response
    }
  }

  let data = null;
  if (options.type === 'stream') {
    data = response.body;
  } else {
    data = await response.json();
  }
  
  const toLogin = () => {
    sessionStorage.setItem('previousPage', window.location.href)
    if (witeList.includes(url)) {
      return
    }
    setTimeout(() => {
      window.location.href = '/login';
    }, 100)
  }

  if (data && data.code == '401') {
    toLogin()
  }
  if (data && data.data && data.data.code == '401') {
    toLogin()
  }
  if (data && data.data && data.data.error && data.data.error.code == '401') {
    toLogin()
  }
  return data;
}
