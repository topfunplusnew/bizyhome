"use client";

import { useEffect } from "react";

export default function GoogleAnalytics() {
  useEffect(() => {
    // 添加第一个脚本 - gtag.js
    const gtagScript = document.createElement("script");
    gtagScript.async = true;
    gtagScript.src = "https://www.googletagmanager.com/gtag/js?id=G-YRBECG96Y4";
    document.head.appendChild(gtagScript);

    // 添加初始化代码脚本
    const initScript = document.createElement("script");
    initScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-YRBECG96Y4');
    `;
    document.head.appendChild(initScript);
    
    return () => {
      // 清理函数
      if (document.head.contains(gtagScript)) {
        document.head.removeChild(gtagScript);
      }
      if (document.head.contains(initScript)) {
        document.head.removeChild(initScript);
      }
    };
  }, []);

  return null;
}

// 为TypeScript添加全局声明
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
} 