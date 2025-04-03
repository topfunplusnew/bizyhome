import Cookies from 'js-cookie';
import { ErrorNoSmg } from './errorHandler';

/**
 * 前端HTTP客户端 - 在组件中使用，自动处理cookies中的token
 */
const clientHttpApi = {
  /**
   * 发送GET请求
   * @param url 请求地址
   * @param params 查询参数
   */
  async get<T = any>(url: string, params?: Record<string, any>): Promise<T> {
    return this.request<T>('GET', url, { params });
  },
  
  /**
   * 发送POST请求
   * @param url 请求地址
   * @param data 请求体数据
   */
  async post<T = any>(url: string, data?: any): Promise<T> {
    return this.request<T>('POST', url, { data });
  },
  
  /**
   * 发送PUT请求
   * @param url 请求地址
   * @param data 请求体数据
   */
  async put<T = any>(url: string, data?: any): Promise<T> {
    return this.request<T>('PUT', url, { data });
  },
  
  /**
   * 发送DELETE请求
   * @param url 请求地址
   */
  async delete<T = any>(url: string): Promise<T> {
    return this.request<T>('DELETE', url);
  },
  
  /**
   * 通用请求方法
   * @param method HTTP方法
   * @param url 请求地址
   * @param options 请求选项
   */
  async request<T = any>(
    method: string, 
    url: string, 
    options: { 
      params?: Record<string, any>; 
      data?: any;
      headers?: Record<string, string>; 
    } = {}
  ): Promise<T> {
    // 构建URL查询参数
    let requestUrl = url;
    if (options.params) {
      const queryParams = new URLSearchParams();
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
      
      const queryString = queryParams.toString();
      if (queryString) {
        requestUrl = `${url}?${queryString}`;
      }
    }
    
    // 构建请求配置
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    // 从cookies获取token并设置认证头
    const authToken = Cookies.get('auth_token');
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    // 构建请求配置
    const config: RequestInit = {
      method,
      headers,
    };
    
    // 如果有请求体，添加到配置中
    if (options.data) {
      config.body = JSON.stringify(options.data);
    }
    
    try {
      const response = await fetch(requestUrl, config);
      
      // 处理响应
      const responseData = await response.json();
      
      // 处理错误响应
      if (!response.ok || (responseData && !responseData.success)) {
        const errorMessage = 
          responseData.error?.message || 
          responseData.error?.any || 
          '请求失败';
          
        const error = new Error(errorMessage);
        (error as any).status = response.status;
        (error as any).data = responseData;
        throw error;
      }
      
      return responseData;
    } catch (error) {
      console.error(`请求出错 (${method} ${url}):`, error);
      throw error;
    }
  }
};

export default clientHttpApi; 