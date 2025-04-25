"use client";
import Image from "next/image";

interface ImageProps {
  picUrl?: any;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}

const DefaultImage = ({width}: {width: number}) => {
  const calculatedHeight = width * 1.2;
  return (
    <div style={{height: `${calculatedHeight}px`}} className="w-full flex items-center justify-center bg-gray-100">
      <p className="text-gray-400">暂无图片</p>
    </div>
  );
};

const CustomImage: React.FC<ImageProps> = ({
  picUrl,
  alt = '图片',
  width = 200,
  className
}) => {  
  
  if (!picUrl) {
    return <DefaultImage width={width} />;
  } else if (Array.isArray(picUrl) && picUrl.length > 0) {
    const finalPicUrl = picUrl[0];
    const imageUrl = typeof finalPicUrl === 'string' && finalPicUrl.startsWith('https') 
      ? finalPicUrl 
      : `https://bizyair-prod.oss-cn-shanghai.aliyuncs.com${finalPicUrl}`;
      
    const calculatedHeight = width * 1.2;

    return (
      <div className={`relative overflow-hidden w-full ${className}`} style={{ height: calculatedHeight }}>
        <Image
          src={imageUrl}
          alt={alt}
          fill
          className="object-cover object-center w-full h-full"
          priority
          unoptimized
        />
      </div>
    );
  } else if (typeof picUrl === 'string') {
    const finalPicUrl = picUrl;
    const imageUrl = finalPicUrl.startsWith('https') 
      ? finalPicUrl 
      : `https://bizyair-prod.oss-cn-shanghai.aliyuncs.com${finalPicUrl}`;
      
    const calculatedHeight = width * 1.2;

    return (
      <div className={`relative overflow-hidden w-full ${className}`} style={{ height: calculatedHeight }}>
        <Image
          src={imageUrl}
          alt={alt}
          fill
          className="object-cover object-center w-full h-full"
          priority
          unoptimized
        />
      </div>
    );
  } else {
    return <DefaultImage width={width} />;
  }
};

export default CustomImage;