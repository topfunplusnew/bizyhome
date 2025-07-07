'use client';

import React from 'react';
import Image from 'next/image';
import course1 from '@/assets/images/course1.webp';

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
        href="https://www.bilibili.com/video/BV1ARz1Y3Ea9?spm_id_from=333.1387.collection.video_card.click"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image className="w-full h-[236px]" src={course1} alt="" />
        <span className="text-lg mt-3 block ellipsis-2 text-slate-300">
          【直播回放】BizyAir最新功能介绍—Flux Tools、SD3.5ControlNet、SAM点选抠图 [12.03]
        </span>
        <span className="text-sm text-slate-400 mt-3 block">2024-12-03</span>
      </a>
    </div>
  );
}
