"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import exampleImage from "@/assets/images/example-test.png";

export default function CustomSwiper() {
  return (
    <Swiper
      modules={[Autoplay]}
      spaceBetween={30}
      slidesPerView={2}
      loop={true}
      pagination={{
        clickable: true,
      }}
      autoplay={{
        delay: 2500,
        disableOnInteraction: true
      }}
    >
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <Image src={exampleImage} alt="" width={512} height={512} />
          <div>
            <p className='leading-[64px] text-[32px]'>抠图</p>
            <p>BizyAir能够自动精准的识别场景中的各类物品，无论是处于前景的细小物件，还是画面中的人物主体，都能迅速且准确地分辨出来。在处理人物写真图像时，人物的每一根头发丝都能被完整且细致地抠取出来，边缘过渡自然，没有丝毫的毛躁与瑕疵。</p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <Image src={exampleImage} alt="" width={512} height={512} />
          <div>
            <p className='leading-[64px] text-[32px]'>抠图</p>
            <p>BizyAir能够自动精准的识别场景中的各类物品，无论是处于前景的细小物件，还是画面中的人物主体，都能迅速且准确地分辨出来。在处理人物写真图像时，人物的每一根头发丝都能被完整且细致地抠取出来，边缘过渡自然，没有丝毫的毛躁与瑕疵。</p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <Image src={exampleImage} alt="" width={512} height={512} />
          <div>
            <p className='leading-[64px] text-[32px]'>抠图</p>
            <p>BizyAir能够自动精准的识别场景中的各类物品，无论是处于前景的细小物件，还是画面中的人物主体，都能迅速且准确地分辨出来。在处理人物写真图像时，人物的每一根头发丝都能被完整且细致地抠取出来，边缘过渡自然，没有丝毫的毛躁与瑕疵。</p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <Image src={exampleImage} alt="" width={512} height={512} />
          <div>
            <p className='leading-[64px] text-[32px]'>抠图</p>
            <p>BizyAir能够自动精准的识别场景中的各类物品，无论是处于前景的细小物件，还是画面中的人物主体，都能迅速且准确地分辨出来。在处理人物写真图像时，人物的每一根头发丝都能被完整且细致地抠取出来，边缘过渡自然，没有丝毫的毛躁与瑕疵。</p>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>
  );
}