'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AuthSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // 简单地重定向到首页
    setTimeout(() => {
      router.push('/');
    }, 100);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">认证成功</h1>
        <p>正在返回首页...</p>
      </div>
    </div>
  );
} 