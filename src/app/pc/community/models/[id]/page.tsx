'use client';

import { useEffect, useState } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";

interface ModelVersion {
  id: string;
  name: string;
  description: string;
  cover_urls: string[];
  created_at: string;
  counter: {
    liked_count: number;
    forked_count: number;
    download_count: number;
  };
  liked: boolean;
  forked: boolean;
}

interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  versions: ModelVersion[];
  counter: {
    liked_count: number;
    forked_count: number;
    download_count: number;
  };
  created_at: string;
  updated_at: string;
}

export default function ModelDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [model, setModel] = useState<Model | null>(null);
  const [currentVersion, setCurrentVersion] = useState<ModelVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModelDetail = async () => {
    setLoading(true);
    const res = await clientFetch(`/community/models/${params.id}`);
    setModel(res.data.data);
    if (res.data.data.versions?.length > 0) {
      setCurrentVersion(res.data.data.versions[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchModelDetail();
  }, [params.id]);

  const handleLike = async () => {
    if (!currentVersion) return;
    await clientFetch(`/community/models/${currentVersion.id}/like`, {
      method: 'POST',
    });
    setCurrentVersion(prev => prev ? {
      ...prev,
      liked: !prev.liked,
      counter: {
        ...prev.counter,
        liked_count: prev.liked ? prev.counter.liked_count - 1 : prev.counter.liked_count + 1
      }
    } : null);
  };

  const handleFork = async () => {
    if (!currentVersion) return;
    await clientFetch(`/community/models/${currentVersion.id}/fork`, {
      method: 'POST',
    });
    setCurrentVersion(prev => prev ? {
      ...prev,
      forked: !prev.forked,
      counter: {
        ...prev.counter,
        forked_count: prev.forked ? prev.counter.forked_count - 1 : prev.counter.forked_count + 1
      }
    } : null);
  };

  const handleDownload = async () => {
    if (!currentVersion) return;
    const res = await clientFetch(`/community/models/${currentVersion.id}/download`, {
      method: 'POST',
    });
    // 处理下载逻辑
    window.open(res.data.data.url, '_blank');
  };

  if (loading) {
    return <div className="p-4">加载中...</div>;
  }

  if (error || !model) {
    return <div className="p-4 text-red-500">{error || '模型不存在'}</div>;
  }

  return (
    <div>
      <HomeHead />
      <div className="min-h-[calc(100vh-500px)] bg-[#353535] text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* 左侧图片区域 */}
            <div className="md:w-1/2">
              <div className="relative h-[400px] rounded-lg overflow-hidden">
                {currentVersion?.cover_urls?.[0] ? (
                  <Image
                    src={currentVersion.cover_urls[0]}
                    alt={model.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                    <span className="text-gray-400">无图片</span>
                  </div>
                )}
              </div>
            </div>

            {/* 右侧信息区域 */}
            <div className="md:w-1/2">
              <h1 className="text-3xl font-bold mb-4">{model.name}</h1>
              <p className="text-gray-300 mb-6">{model.description}</p>
              
              <div className="flex gap-4 mb-6">
                <button
                  className={`px-4 py-2 rounded ${
                    currentVersion?.liked ? 'bg-[#7C3AED]' : 'bg-[#2A2A2A]'
                  }`}
                  onClick={handleLike}
                >
                  点赞 ({currentVersion?.counter.liked_count || 0})
                </button>
                <button
                  className={`px-4 py-2 rounded ${
                    currentVersion?.forked ? 'bg-[#7C3AED]' : 'bg-[#2A2A2A]'
                  }`}
                  onClick={handleFork}
                >
                  复刻 ({currentVersion?.counter.forked_count || 0})
                </button>
                <button
                  className="px-4 py-2 rounded bg-[#2A2A2A]"
                  onClick={handleDownload}
                >
                  下载 ({currentVersion?.counter.download_count || 0})
                </button>
              </div>

              <div className="bg-[#2A2A2A] p-4 rounded-lg">
                <h2 className="text-xl font-semibold mb-4">版本信息</h2>
                <div className="space-y-2">
                  <p>创建时间: {new Date(model.created_at).toLocaleDateString()}</p>
                  <p>更新时间: {new Date(model.updated_at).toLocaleDateString()}</p>
                  <p>类型: {model.type}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <HomeFoot />
    </div>
  );
} 