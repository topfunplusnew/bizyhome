'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import svgGithub from '@/assets/images/github.svg';
import goToIcon from '@/assets/images/go-to-icon.svg';
import HomeExample from './homeExample';
import HomeFoot from '@/components/pc/models/homeFoot';
import HomeBizyair from './homBizyair';
import HomeBizyLink from './homBizyLink';
import HomeIntroduceLeft from './introduceLeft';
import HomeIntroduceRight from './introduceRight';
import HomeAdvantage1 from './advantage1';
import HomeAdvantage2 from './advantage2';
import HomeAdvantage3 from './advantage3';
import HomeCourse1 from './course1';
import HomeCourse2 from './course2';
import HomeCourse3 from './course3';
import LoginPopupBanner from '@/components/banner/LoginPopupBanner';
// import TopRightBanner from '@/components/banner/TopRightBanner';
import { useBannerStore, BannerService } from '@/services/bannerService';
import { useAuthStore } from '@/store/authStore';
import Cookies from 'js-cookie';
import { isLoginPermit } from '@/utils/utils';
import HomeHeadBf from '@/components/pc/models/homeHead-bf';

// process.env.NEXT_PUBLIC_PLATFORM

export default function PCHomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [clickCount, setClickCount] = useState(0);
  const {
    popupBanners,
    // topRightBanners,
    hasShownPopup,
    fetchBanners,
    markPopupShown,
    isPopupExpired,
  } = useBannerStore();

  // 获取banner数据
  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  // 处理弹框关闭
  const handlePopupClose = () => {
    markPopupShown();
  };

  // 判断是否显示弹框
  const shouldShowPopup = BannerService.shouldShowPopup(
    isAuthenticated,
    hasShownPopup,
    popupBanners,
    isPopupExpired()
  );

  const handleClickTitle = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount % 5 === 0) {
      let envionmentVariables = '';
      if (
        Cookies.get('abtest') &&
        Cookies.get('abtest') === 'bza-849c108f-3d91-4600-ae04-65e6d0bc1345'
      ) {
        envionmentVariables = '🚀 BizyAir 公测版';
      } else {
        envionmentVariables = '🚀 BizyAir 正式版';
      }
      console.log(
        `%c${envionmentVariables}%c `,
        'background:#743aed;color:#fff;padding:6px 12px;border-radius:4px;font-size:32px',
        'color:#9ca3af;font-size:16px'
      );
    }
  };

  // 判断是否显示右上角banner
  // const shouldShowTopRight = BannerService.shouldShowTopRight(topRightBanners);

  return (
    <div className="h-screen overflow-y-auto scrollbar-custom">
      <div className="fixed top-0 left-0 z-10 w-full">
        <HomeHeadBf />
      </div>
      <div className="w-full overflow-hidden mask-bg bg-cover bg-center">
        <p
          onClick={handleClickTitle}
          className="h-[108px] text-center text-violet-600 text-[80px] mt-[106px] font-bold"
        >
          {/* BizyAir */}
          BizyAir
        </p>
        <p className="text-center text-slate-300 text-lg leading-loose mt-6">
          {/* 打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题 */}
          无门槛在线使用丰富的预装插件和模型。
          <br />
          {/* 内置众多精选模型与节点，无需复杂配置，开箱即用 */}
          灵活调整工作流，可自由导出为 API、AI 应用。
          <br />
          {/* 更支持上传自定义模型和节点，满足多样化需求 */}
          实现从设计到部署的无缝衔接。
        </p>
        <div className="flex justify-center mt-8">
          <button
            className="text-white text-lg px-10 py-2 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-[120px] justify-center items-center gap-3 inline-flex cursor-pointer"
            onClick={() => {
              isLoginPermit(() => {
                router.push('/workbench');
              });
            }}
          >
            开始创作
            {/* <Image src={svgGithub} alt="" width={24} height={24} /> */}
          </button>
        </div>
        <HomeBizyair />
      </div>
      <p className="text-center text-violet-600 text-[56px] mt-24 font-bold">ComfyUI插件</p>
      <p className="text-center text-slate-300 text-lg leading-loose mt-6">
        打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题
        <br />
        内置众多精选模型与节点，无需复杂配置，开箱即用
        <br />
        更支持上传自定义模型和节点，满足多样化需求
      </p>
      <div className="flex justify-center pb-10 mt-8">
        {/* <a
          className="px-10 py-3 text-lg bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-[120px] justify-center items-center gap-3 inline-flex"
          href="https://bizy-air.oss-cn-beijing.aliyuncs.com/bizylink/BizyLink-Setup-latest.exe"
        >
          一键使用请下载 BizyLink
        </a> */}
        <a
          className="text-white text-lg px-10 py-2 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-[120px] justify-center items-center gap-3 inline-flex"
          href="https://github.com/siliconflow/BizyAir/"
          target="_blank"
          rel="noopener noreferrer"
        >
          立即使用
          <Image src={svgGithub} alt="" width={24} height={24} />
        </a>
      </div>
      <div className={`flex justify-center mt-10 w-[1420px] mx-auto`}>
        <div className="h-[558px] w-[620px] flex-col justify-start items-start gap-12 pt-6 inline-flex">
          <div className="px-4 border-l-2 border-slate-600 hover:border-[#743aed] justify-center items-center gap-2.5 inline-flex overflow-hidden">
            <div className="text-slate-400 hover:text-slate-200">
              <span className="font-medium ">一键启动 ComfyUI</span>
              <p className="mt-3">
                <span className="text-xl font-medium ">无需用户与命令行打交道，</span>
                <span className="text-[#bd9cf6] ttext-xl font-medium ">点击即用</span>
              </p>
            </div>
          </div>
          <div className="px-4 border-l-2 border-slate-600 hover:border-[#743aed] flex-col justify-start items-start gap-2.5 flex">
            <div className="pr-[103px] pb-[3px] justify-start items-center inline-flex">
              <div className="text-slate-400 hover:text-slate-200">
                <span className="font-normal ">自带 BizyAir 插件</span>
                <p className="mt-3">
                  <span className="text-xl font-normal ">接入强大的云节点服务，随心所欲完成 </span>
                  <span className="text-[#bd9cf6] text-xl font-normal font-['PingFang SC'] leading-9">
                    AI 内容创作
                  </span>
                </p>
              </div>
            </div>
          </div>
          <div className="px-4 border-l-2 border-slate-600 hover:border-[#743aed] flex-col justify-start items-start gap-2.5 flex">
            <div className="text-slate-400 hover:text-slate-200">
              <span className="font-normal ">内置版本管理工具</span>
              <p className="mt-3">
                <span className="text-xl font-normal ">轻松升级、</span>
                <span className="text-[#bd9cf6] text-xl font-normal ">切换 ComfyUI版本</span>
              </p>
            </div>
          </div>
          <div className="px-4 border-l-2 border-slate-600 hover:border-[#743aed] flex-col justify-start items-start gap-2.5 flex">
            <div className="text-slate-400 hover:text-slate-200">
              <span className="font-normal ">支持插件管理</span>
              <p className="mt-3">
                <span className="text-xl font-normal ">随心所欲使用</span>
                <span className="text-[#bd9cf6] text-xl font-normal ">各种插件</span>
              </p>
            </div>
          </div>
          <div className="px-4 border-l-2 border-slate-600 hover:border-[#743aed] flex-col justify-start items-start gap-2.5 flex">
            <div className="text-slate-400 hover:text-slate-200">
              <span className="font-normal ">一键加载/共享配置文件</span>
              <p className="mt-3">
                <span className="text-xl font-normal ">好友间的插件也可以</span>
                <span className="text-[#bd9cf6] text-xl font-normal ">分享和收藏</span>
              </p>
            </div>
          </div>
        </div>
        <HomeBizyLink />
      </div>

      <div className={`w-full h-[682px] mask-bg bg-cover bg-center flex justify-center mt-24 `}>
        <div className="w-[1360px] flex justify-between items-center gap-10">
          <HomeIntroduceLeft />
          <HomeIntroduceRight />
        </div>
      </div>

      <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">BizyAir优势</p>
      <div className="mt-10 w-[1360px] mx-auto flex justify-between gap-6">
        <HomeAdvantage1 />
        <HomeAdvantage2 />
        <HomeAdvantage3 />
      </div>

      <div className="w-full overflow-hidden pb-10 mask-bg bg-cover bg-center mt-24">
        <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">场景示例</p>
        <div className="pt-24 pb-12">
          <HomeExample />
        </div>
      </div>
      <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">如何使用 BizyAir</p>
      <ul className="flex justify-between gap-10 mt-10 w-[1360px] mx-auto">
        <li className="flex-1">
          <HomeCourse1 />
        </li>
        <li className="flex-1">
          <HomeCourse2 />
        </li>
        <li className="flex-1">
          <HomeCourse3 />
        </li>
      </ul>
      <p className="mt-14 text-center">
        <a
          href="https://space.bilibili.com/3546734179387926/lists?sid=3929471&spm_id_from=333.788.0.0"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center text-slate-200 text-base gap-2"
        >
          更多教程
          <Image src={goToIcon} alt="" width={20} height={20} />
        </a>
      </p>
      <HomeFoot />

      {/* Banner组件 */}
      {shouldShowPopup && <LoginPopupBanner banners={popupBanners} onClose={handlePopupClose} />}

      {/* {shouldShowTopRight && <TopRightBanner banners={topRightBanners} />} */}
    </div>
  );
}
