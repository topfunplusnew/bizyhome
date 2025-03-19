"use client";

import React from "react";
import Image from "next/image";
import modelIcon from '@/assets/images/model-icon.svg';

import { useInView } from "react-intersection-observer";

export default function CustomSwiper() {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: false,
  });
  
  return (
    <div 
      ref={ref}
      className={`w-full ${
        inView ? 'animate-fadeIn' : 'opacity-0'
      }`}>
      <div className="w-full px-4 py-4 bg-slate-800 rounded-lg shadow-md flex-col justify-start items-start gap-4 flex">
        <div className="self-stretch flex justify-between items-center">
          <div className="text-slate-100 text-xl font-semibold">丰富的功能与模型支持</div>
          <div className="w-12 h-12 relative">
            <Image src={modelIcon} alt="" layout="responsive" />
          </div>
        </div>
        
        <div className="self-stretch flex-col justify-start items-start gap-4 flex">
          <div className="self-stretch text-slate-200 text-sm leading-6">
            在功能和模型支持方面，BizyAir 表现得极为出色。它支持 sd3.5、sdxl、controlnet、flux 
            等多种主流模型和节点，用户无需手动搭建复杂的工作流程，就能轻松实现多种创意效果。
          </div>
        </div>
        
        <div className="w-full flex flex-wrap justify-center gap-2 pt-2">
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">BizyAir SiliconCloud API</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">Joy Caption</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">FLUX Redux</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">FLUX PuLID</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">SD3.5 ControlNet</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">SDXL InstantID</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">PixelWave Flux</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">FLUX Fill</div>
          </div>
          <div className="px-3 py-1 rounded-full border border-violet-600">
            <div className="text-center text-slate-200 text-xs">Kolors</div>
          </div>
        </div>
      </div>
    </div>
  );
}