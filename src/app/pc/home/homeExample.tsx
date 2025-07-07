'use client';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Compare } from '@/components/pc/models/compare';
import exampleImage1 from '@/assets/images/exampleImage1.png';
import exampleImage1Hover from '@/assets/images/exampleImage1-hover.png';
import exampleImage2 from '@/assets/images/exampleImage2.png';
import exampleImage2Hover from '@/assets/images/exampleImage2-hover.png';
import exampleImage3 from '@/assets/images/exampleImage3.png';
import exampleImage3Hover from '@/assets/images/exampleImage3-hover.png';
import exampleImage4 from '@/assets/images/exampleImage4.png';
import exampleImage4Hover from '@/assets/images/exampleImage4-hover.png';
import { useRef } from 'react';
import type { Swiper as SwiperType } from 'swiper';

export default function CustomSwiper() {
  // 创建 Swiper 实例的引用
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <Swiper
      modules={[Autoplay, Navigation]}
      spaceBetween={30}
      slidesPerView={2}
      loop={true}
      pagination={{
        clickable: true,
      }}
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }}
      speed={1000}
      onSwiper={swiper => {
        swiperRef.current = swiper;
      }}
      navigation={true}
      className="min-w-[1400px] relative group"
    >
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <div className="border rounded-3xl dark:bg-neutral-900 bg-neutral-100  border-neutral-200 dark:border-neutral-800">
            <Compare
              firstImage={exampleImage1.src}
              secondImage={exampleImage1Hover.src}
              firstImageClassName="object-cover object-left-top"
              secondImageClassname="object-cover object-left-top"
              className="h-[256px] w-[256px]"
              slideMode="hover"
            />
          </div>
          <div>
            <p className="leading-[64px] text-slate-300 text-[32px] font-semibold">抠图</p>
            <p className="ellipsis-8 text-slate-400">
              BizyAir能够自动精准的识别场景中的各类物品，无论是处于前景的细小物件，还是画面中的人物主体，都能迅速且准确地分辨出来。在处理人物写真图像时，人物的每一根头发丝都能被完整且细致地抠取出来，边缘过渡自然，没有丝毫的毛躁与瑕疵。
            </p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <div className="border rounded-3xl dark:bg-neutral-900 bg-neutral-100  border-neutral-200 dark:border-neutral-800">
            <Compare
              firstImage={exampleImage2.src}
              secondImage={exampleImage2Hover.src}
              firstImageClassName="object-cover object-left-top"
              secondImageClassname="object-cover object-left-top"
              className="h-[256px] w-[256px]"
              slideMode="hover"
            />
          </div>
          <div>
            <p className="leading-[64px] text-slate-300 text-[32px] font-semibold">背景图替换</p>
            <p className="ellipsis-8 text-slate-400">
              它具备极其精准的人物识别能力，能够迅速锁定图片中的人物主体。能够在确保人物保持完全不变的情况下，对背景进行随心所欲的替换。神奇之处在于，人物在新背景下毫无违和感，显得自然和谐，周边的光影效果也完美适配，宛如照片原本就是在该场景下拍摄的。
            </p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <div className="border rounded-3xl dark:bg-neutral-900 bg-neutral-100  border-neutral-200 dark:border-neutral-800">
            <Compare
              firstImage={exampleImage3.src}
              secondImage={exampleImage3Hover.src}
              firstImageClassName="object-cover object-left-top"
              secondImageClassname="object-cover object-left-top"
              className="h-[256px] w-[256px]"
              slideMode="hover"
            />
          </div>
          <div>
            <p className="leading-[64px] text-slate-300 text-[32px] font-semibold">高清修复</p>
            <p className="ellipsis-8 text-slate-400">
              BizyAir 使用 Flux 的高清修复，它借助强大的 AI
              能力，能够精准地还原图像原本的模样。在处理模糊细节方面，表现堪称卓越。能够智能分析画面内容，对缺失或模糊的信息进行合理推断与补充。
            </p>
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className="flex px-20 gap-10">
          <div className="border rounded-3xl dark:bg-neutral-900 bg-neutral-100  border-neutral-200 dark:border-neutral-800">
            <Compare
              firstImage={exampleImage4.src}
              secondImage={exampleImage4Hover.src}
              firstImageClassName="object-cover object-left-top"
              secondImageClassname="object-cover object-left-top"
              className="h-[256px] w-[256px]"
              slideMode="hover"
            />
          </div>
          <div>
            <p className="leading-[64px] text-slate-300 text-[32px] font-semibold">产品换装图</p>
            <p className="ellipsis-8 text-slate-400">
              它具备极其精准的人物识别能力，能够迅速锁定图片中的人物主体。能够在确保人物保持完全不变的情况下，对背景进行随心所欲的替换。神奇之处在于，人物在新背景下毫无违和感，显得自然和谐，周边的光影效果也完美适配，宛如照片原本就是在该场景下拍摄的。
            </p>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>
  );
}
