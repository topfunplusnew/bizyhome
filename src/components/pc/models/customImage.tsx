'use client';
import Image from 'next/image';
import { useState } from 'react';
import defaultPic from '@/assets/images/default-pic.png';

interface ImageProps {
  picUrl?: any;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}

const DefaultImage = ({ width, height }: { width: number; height?: number }) => {
  const calculatedHeight = height || width * 1.3333; // 使用传入的height或计算3:4比例
  return (
    <div
      style={{ height: `${calculatedHeight}px` }}
      className="w-full flex flex-col items-center pt-[24%] box-border bg-gray-900/30"
    >
      <Image src={defaultPic} alt="暂无图片" width={width / 2} height={calculatedHeight / 2} />
      <p className="text-gray-400">暂无图片</p>
    </div>
  );
};

// 判断是否为视频文件
const isVideoFile = (url: string): boolean => {
  const videoExtensions = ['.mp4', '.webm', '.avi', '.mov', '.wmv', '.flv', '.mkv', '.m4v'];
  const lowerUrl = url.toLowerCase();
  return videoExtensions.some(ext => lowerUrl.includes(ext));
};

// 视频组件
const VideoComponent = ({
  videoUrl,
  thumbnailUrl,
  alt,
  width,
  height,
  className,
}: {
  videoUrl: string;
  thumbnailUrl: string;
  alt: string;
  width: number;
  height?: number;
  className?: string;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const calculatedHeight = height || width * 1.3333; // 使用传入的height或计算3:4比例

  return (
    <div
      className={`relative overflow-hidden w-full ${className}`}
      style={{ height: calculatedHeight }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {!isHovered ? (
        imageError ? (
          <DefaultImage width={width} height={height} />
        ) : (
          <Image
            src={thumbnailUrl}
            alt={alt}
            fill
            className="object-cover object-center w-full h-full"
            priority
            unoptimized
            onError={() => {
              console.log('error', thumbnailUrl);
              setImageError(true);
            }}
          />
        )
      ) : (
        <video
          src={videoUrl}
          className="object-cover object-center w-full h-full"
          autoPlay
          muted
          loop
          playsInline
        />
      )}
    </div>
  );
};

const CustomImage: React.FC<ImageProps> = ({
  picUrl,
  alt = '图片',
  width = 200,
  height,
  className,
}) => {
  const [imageError, setImageError] = useState(false);
  const calculatedHeight = height || width * 1.3333; // 使用传入的height或计算3:4比例

  if (!picUrl) {
    return <DefaultImage width={width} height={height} />;
  } else if (Array.isArray(picUrl) && picUrl.length > 0 && picUrl[0] !== '') {
    const finalPicUrl = picUrl[0];
    const fullUrl =
      typeof finalPicUrl === 'string' && finalPicUrl.startsWith('https')
        ? finalPicUrl
        : `https://bizyair-prod.oss-cn-shanghai.aliyuncs.com${finalPicUrl}`;

    // 检查是否为视频
    if (isVideoFile(fullUrl)) {
      const thumbnailUrl = `${fullUrl}?x-oss-process=video/snapshot,t_000,w_360,f_jpg`;
      return (
        <VideoComponent
          videoUrl={fullUrl}
          thumbnailUrl={thumbnailUrl}
          alt={alt}
          width={width}
          height={height}
          className={className}
        />
      );
    }

    return (
      <div
        className={`relative overflow-hidden w-full ${className}`}
        style={{ height: calculatedHeight }}
      >
        {imageError ? (
          <DefaultImage width={width} height={height} />
        ) : (
          <Image
            src={fullUrl}
            alt={alt}
            fill
            className="object-cover object-center w-full h-full"
            priority
            unoptimized
            onError={() => {
              console.log('error', fullUrl);
              setImageError(true);
            }}
          />
        )}
      </div>
    );
  } else if (typeof picUrl === 'string' && picUrl !== '') {
    const finalPicUrl = picUrl;
    const fullUrl = finalPicUrl.startsWith('https')
      ? finalPicUrl
      : `https://bizyair-prod.oss-cn-shanghai.aliyuncs.com${finalPicUrl}`;

    // 检查是否为视频
    if (isVideoFile(fullUrl)) {
      const thumbnailUrl = `${fullUrl}?x-oss-process=video/snapshot,t_000,w_360,f_jpg`;
      return (
        <VideoComponent
          videoUrl={fullUrl}
          thumbnailUrl={thumbnailUrl}
          alt={alt}
          width={width}
          height={height}
          className={className}
        />
      );
    }

    return (
      <div
        className={`relative overflow-hidden w-full ${className}`}
        style={{ height: calculatedHeight }}
      >
        {imageError ? (
          <DefaultImage width={width} height={height} />
        ) : (
          <Image
            src={fullUrl}
            alt={alt}
            fill
            className="object-cover object-center w-full h-full"
            onError={() => {
              console.log('error', fullUrl);
              setImageError(true);
            }}
            priority
            unoptimized
          />
        )}
      </div>
    );
  } else {
    return <DefaultImage width={width} height={height} />;
  }
};

export default CustomImage;
