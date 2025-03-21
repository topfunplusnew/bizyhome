"use client";

import React from "react";
import Image from "next/image";
import bizylink from '@/assets/images/bizylink.webp';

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
        `w-[740px] h-[574px] relative overflow-hidden ${
          inView? 'scale-box' : 'scale-box-false'
        }`
      }>
      <Image
        src={bizylink} 
        className="scale-block"
        alt="" 
        width={740} 
        height={574} />
    </div>
  );
}