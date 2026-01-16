'use client';

import Image from 'next/image';
import React, { useMemo, useState, useEffect } from 'react';
import defaultPic from '@/assets/images/default-pic.png';

// 从 URL 中提取 image_size 参数的工具函数
export const getImageSizeFromUrl = (src: string): null | { width: number; height: number } => {
  if (!src) return null;

  const match = src.match(/[?&]image_size=(\d+)\*(\d+)/);
  if (match) {
    const w = parseInt(match[1], 10);
    const h = parseInt(match[2], 10);
    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0) {
      return { width: w, height: h };
    }
  }
  return null;
};

// 根据 image_size 计算图片显示样式（供外部组件使用）
export const getImageDisplayStyles = (
  imageSize: { width: number; height: number } | null,
  contain: boolean
) => {
  if (!imageSize) {
    if (contain) {
      return {
        imageClassName: 'object-contain object-center',
        containerStyle: {} as React.CSSProperties,
      };
    }
    return {
      imageClassName: 'object-cover object-center',
      containerStyle: {} as React.CSSProperties,
    };
  }

  const aspectRatio = imageSize.width / imageSize.height;

  let imageClassName = 'object-cover object-center';
  let containerStyle: React.CSSProperties = {};

  if (aspectRatio > 2) {
    // 宽高比 > 2：宽100%，垂直居中
    imageClassName = 'object-contain object-center';
    containerStyle = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    };
  } else if (1 / aspectRatio > 2) {
    // 高宽比 > 2：高100%，水平居中
    imageClassName = 'object-contain object-center';
    containerStyle = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    };
  }

  return { imageClassName, containerStyle };
};

interface SmartImageProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  contain?: boolean;
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
}

// 占位组件（内部使用）
const DefaultImage = ({ width, height }: { width: number; height?: number }) => {
  const calculatedHeight = height || width * 1.3333; // 使用传入的height或计算3:4比例
  return (
    <div
      style={{ height: `${calculatedHeight}px` }}
      className="w-full flex flex-col box-border bg-gray-900/30 justify-center items-center"
    >
      <Image src={defaultPic} alt="" width={width / 2} height={calculatedHeight / 2} />
      <p className="text-gray-400 pb-8">暂无图片</p>
    </div>
  );
};
/**
 * 智能图片组件，统一处理图片展示
 * - 检查 URL 是否有 image_size 参数
 * - 如果有：显示占位图 + 根据宽高比调整显示策略
 *   - 宽高比 > 2：宽100%，垂直居中
 *   - 高宽比 > 2：高100%，水平居中
 *   - 否则使用原逻辑（object-cover）
 * - 如果没有：使用原逻辑（object-cover），不显示占位图
 */
const SmartImage = ({
  src,
  alt = '图片',
  width,
  height,
  className = '',
  fill = false,
  contain = false,
  priority = false,
  unoptimized = false,
}: SmartImageProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  // 当 src 变化时，重置加载状态
  useEffect(() => {
    setImageLoaded(false);
  }, [src]);

  // 从 URL 字符串中直接提取 image_size 参数（使用正则匹配）
  const imageSize = useMemo(() => getImageSizeFromUrl(src), [src]);

  // 计算宽高比
  const aspectRatio = useMemo(() => {
    if (!imageSize) return null;
    return imageSize.width / imageSize.height;
  }, [imageSize]);

  // 根据宽高比决定显示方式
  const { imageClassName, containerStyle: baseContainerStyle } = useMemo(
    () => getImageDisplayStyles(imageSize, contain),
    [imageSize, contain]
  );

  // 判断是否应该使用 fill 模式：
  // 注意：如果没有 width/height 且没有 imageSize，不使用 fill 模式，让图片自然显示
  const shouldUseFill =
    fill || (imageSize && aspectRatio !== null && (aspectRatio > 2 || 1 / aspectRatio > 2));

  // 计算最终的宽高
  const finalWidth = width || imageSize?.width || 600;
  const finalHeight = height || imageSize?.height || 800;

  // 容器样式
  const finalContainerStyle = useMemo(() => {
    const baseStyle = baseContainerStyle || {};
    if (width && height && !fill) {
      return {
        ...baseStyle,
        width: `${width}px`,
        height: `${height}px`,
        overflow: 'hidden',
      };
    }
    if (!width && !height && imageSize) {
      const aspectRatio = imageSize.width / imageSize.height;
      return {
        ...baseStyle,
        aspectRatio: `${aspectRatio}`,
        width: '100%',
        overflow: 'hidden',
      };
    }
    if (!width && !height && !imageSize) {
      return {
        ...baseStyle,
        width: '100%',
      };
    }
    // 如果没有设置宽高，但有 imageSize，使用 aspect-ratio 来撑起容器
    if (!width && !height && imageSize) {
      const aspectRatio = imageSize.width / imageSize.height;
      return {
        ...baseStyle,
        aspectRatio: `${aspectRatio}`,
        width: '100%',
        overflow: 'hidden',
      };
    }
    // 如果既没有 width/height 也没有 imageSize，让容器宽度占满父容器，高度由图片撑起
    if (!width && !height && !imageSize) {
      return {
        ...baseStyle,
        width: '100%',
      };
    }
    return baseStyle;
  }, [baseContainerStyle, width, height, fill, imageSize]);

  // 统一的错误处理
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.src = defaultPic.src;
    setImageLoaded(true);
  };

  // 统一的 Image 组件基础属性
  const baseImageProps = {
    src,
    alt,
    priority,
    unoptimized,
    onLoad: () => setImageLoaded(true),
    onError: handleError,
    className: `${imageClassName} transition-opacity ${imageLoaded ? 'opacity-100' : 'opacity-0'}`,
  };

  // 渲染 Image 组件
  const renderImage = () => {
    if (shouldUseFill) {
      return (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={!width && !height && !imageSize ? '100vw' : undefined}
          className={baseImageProps.className}
          priority={priority}
          unoptimized={unoptimized}
          onLoad={baseImageProps.onLoad}
          onError={baseImageProps.onError}
        />
      );
    }

    // 如果没有 width/height 也没有 imageSize，让图片宽度占满父容器，高度等比放大
    if (!width && !height && !imageSize) {
      if (contain) {
        // contain 模式下，使用 fill 模式，让图片填充容器但不超出
        return (
          <div className={`relative ${className}`} style={finalContainerStyle}>
            <Image
              src={src}
              alt={alt}
              fill
              sizes="100vw"
              className={`${imageClassName} transition-opacity ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              priority={priority}
              unoptimized={unoptimized}
              onLoad={() => setImageLoaded(true)}
              onError={e => {
                const target = e.target as HTMLImageElement;
                target.src = defaultPic.src;
                setImageLoaded(true);
              }}
            />
          </div>
        );
      }
      // 非 contain 模式，使用 w-full h-auto 让图片宽度占满，高度等比
      return (
        <div className={`relative ${className}`} style={finalContainerStyle}>
          <Image
            src={src}
            alt={alt}
            width={0}
            height={0}
            sizes="100vw"
            className={`${imageClassName} transition-opacity w-full h-auto ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            priority={priority}
            unoptimized={unoptimized}
            onLoad={() => setImageLoaded(true)}
            onError={e => {
              // 加载失败时显示默认图片
              const target = e.target as HTMLImageElement;
              target.src = defaultPic.src;
              setImageLoaded(true);
            }}
          />
        </div>
      );
    }
  };
  return (
    <div className={`relative ${className}`} style={finalContainerStyle}>
      {!imageLoaded && <DefaultImage width={finalWidth} height={finalHeight} />}
      {renderImage()}
    </div>
  );
};
export default React.memo(SmartImage);
