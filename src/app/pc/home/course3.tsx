'use client';

import React from 'react';
import Image from 'next/image';
import course1 from '@/assets/images/course3.webp';

import { useInView } from 'react-intersection-observer';

export default function CustomSwiper() {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: false,
  });
  return (
    <div ref={ref} className={`w-full ${inView ? 'scale-box' : 'scale-box-false'}`}>
      <a
        className="scale-block block"
        href="https://www.bilibili.com/video/BV1P7rzYFEeq?spm_id_from=333.1387.collection.video_card.click"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image className="w-full h-[236px]" src={course1} alt="" />
        <span className="text-lg text-slate-300 mt-3 block ellipsis-2">
          【直播回放】BizyAir社区工作流的分享和使用（纯享）
        </span>
        <span className="text-sm text-slate-400 mt-3 block">2025-01-09</span>
      </a>
    </div>
  );
}
