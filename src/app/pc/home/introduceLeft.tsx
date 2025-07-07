'use client';

import React from 'react';
import Image from 'next/image';
import modelIcon from '@/assets/images/model-icon.svg';

import { useInView } from 'react-intersection-observer';

export default function CustomSwiper() {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: false,
  });
  return (
    <div ref={ref} className={`h-[490px] flex-1 ${inView ? 'rotate-box' : 'rotate-box-false'}`}>
      <div className="h-[490px] flex-1 px-6 py-4 bg-slate-800 rounded-lg shadow-[0px_12px_32px_-12px_rgba(31,38,76,0.04)] shadow-[0px_8px_24px_0px_rgba(31,38,76,0.04)] shadow-[0px_0px_1px_0px_rgba(31,38,76,0.16)] flex-col justify-start items-start gap-6 inline-flex rotate-block-left">
        <div className="self-stretch h-16 justify-start items-center gap-4 inline-flex">
          <div className="grow shrink basis-0 text-slate-300 text-[32px] font-semibold">
            丰富的功能与模型支持
          </div>
          <div className="w-16 h-16 relative">
            <Image src={modelIcon} alt="" />
          </div>
        </div>
        <div className="self-stretch grow shrink basis-0 flex-col justify-start items-start gap-6 flex">
          <div className="self-stretch text-slate-400 text-base leading-7">
            在功能和模型支持方面，BizyAir 表现得极为出色。它支持 sd3.5、sdxl、controlnet、flux
            等多种主流模型和节点，用户无需手动搭建复杂的工作流程，就能轻松实现多种创意效果。
          </div>
        </div>
        <div className="w-[594px] h-[249px] relative">
          <div className="h-10 px-4 py-2 left-[61.50px] top-[209px] absolute rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">BizyAir SiliconCloud VLM API</div>
          </div>
          <div className="h-10 px-4 py-2 left-[450.50px] top-[204.71px] absolute rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">Joy Caption2</div>
          </div>
          <div className="h-10 px-4 py-2 left-0 top-[203.11px] absolute origin-top-left rotate-[-39.45deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">Joy Caption1</div>
          </div>
          <div className="h-10 px-4 py-2 left-[317.54px] top-[129.26px] absolute origin-top-left rotate-[7.99deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">BizyAir SiliconCloud LLM API</div>
          </div>
          <div className="h-10 px-4 py-2 left-[377.72px] top-[97.36px] absolute origin-top-left rotate-[8.15deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">SD3.5 ControlNet Blur</div>
          </div>
          <div className="h-10 px-4 py-2 left-[378.67px] top-[55px] absolute origin-top-left rotate-[8.15deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">FLUX Redux</div>
          </div>
          <div className="h-10 px-4 py-2 left-[72.57px] top-[95.41px] absolute origin-top-left rotate-[-23.47deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">FLUX PuLID</div>
          </div>
          <div className="h-10 px-4 py-2 left-[269.21px] top-[153.22px] absolute origin-top-left rotate-[15.53deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">QwQ-32B-Preview</div>
          </div>
          <div className="h-10 px-4 py-2 left-[108px] top-[169px] absolute rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">FLUX.1-pro</div>
          </div>
          <div className="h-10 px-4 py-2 left-[198.41px] top-[133.54px] absolute origin-top-left rotate-[-20deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">SDXL InstantID</div>
          </div>
          <div className="h-10 px-4 py-2 left-[116.35px] top-[159.75px] absolute origin-top-left rotate-[-29deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">PixelWave Flux.1-dev</div>
          </div>
          <div className="h-10 px-4 py-2 left-[308.28px] top-0 absolute origin-top-left rotate-45 rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">FLUX Fill</div>
          </div>
          <div className="h-10 px-4 py-2 left-[1.22px] top-[115.65px] absolute origin-top-left rotate-[-38deg] rounded-[22px] border border-violet-600 justify-start items-start gap-2.5 inline-flex">
            <div className="text-center text-slate-200 text-lg">Kolors</div>
          </div>
        </div>
      </div>
    </div>
  );
}
