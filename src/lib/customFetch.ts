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
  if (options.headers) {
    options.headers = {
      'Content-Type': 'application/json',
      'authorization': `Bearer ${cookieStore.get('auth_token')?.value}`,
      "cookies": cookieStore.get('auth_token')?.value,
      ...options.headers
    }
  }
  try {
    const response = await fetch(`${host}${url}`, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}