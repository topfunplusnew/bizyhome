"use client";
import Image from "next/image";

interface ImageProps {
  picUrl?: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}

const DefaultImage = () => {
  // 你可以替换成你的默认图片地址
  const defaultImageUrl = '/path/to/default-image.png';
  
  return (
    <img 
      src={defaultImageUrl}
      alt="默认图片"
    />
  );
};

const CustomImage: React.FC<ImageProps> = ({
  picUrl,
  alt = '图片',
  width,
  height,
  className
}) => {
  return (
    <>
      {picUrl ? (
        <Image
          src={picUrl}
          alt={alt}
          width={width}
          height={height}
          className={className}
        />
      ) : (
        <DefaultImage />
      )}
    </>
  );
};

export default CustomImage;