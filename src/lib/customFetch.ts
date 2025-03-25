import { cookies } from 'next/headers'

const host = 'http://localhost:3000/api';
interface Options {
  method?: string;
  param?: any;
  body?: any;
  headers?: any;
  credentials?: RequestCredentials;
}

export async function customFetch(url: string, options?: Options): Promise<any> {
  const cookieStore = await cookies()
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
  const authToken = cookieStore.get('auth_token')?.value;
  if (authToken) {
    options.headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${host}${url}`, options);
    if (!response.ok) {
      console.log('错了')
      return {
        status: response.status,
        statusText: response
      }
      // throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}