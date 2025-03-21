"use client";

import React from "react";
import Image from "next/image";
import advantageIcon2 from '@/assets/images/advantage-icon2.png';

import { useInView } from "react-intersection-observer";

export default function CustomSwiper() {

  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: false,
  });
  return (
    <div 
      ref={ref} 
      className={
        `flex-1 h-[460.72px] ${
          inView? 'scale-box' : 'scale-box-false'
        }`
      }>
      <div className="flex-1 h-[460.72px] p-8 bg-[#e5f7ff]/10 rounded-lg border border-white/10 flex-col justify-start items-start gap-4 inline-flex scale-block">
        <Image className="w-full h-40" src={advantageIcon2} alt="" />
        <div className="self-stretch text-slate-300 text-[32px] font-semibold">简化操作流程</div>
        <div className="self-stretch text-slate-400 text-base leading-loose">对于不熟悉编程和 API 调用的用户来说，BizyAir 通过可视化的节点操作，让用户无需编写代码即可实现各种功能，降低了使用门槛，使操作更加直观和便捷。</div>
      </div>
    </div>
  );
}