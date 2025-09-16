'use client';

import Image from 'next/image';
import { useEffect } from 'react';
// import svgGithub from '@/assets/images/github.svg';
import goToIcon from '@/assets/images/go-to-icon.svg';
import HomeHead from '@/components/wap/homeHead';
import HomeFoot from '@/components/wap/homeFoot';
import HomeBizyair from './homBizyair';
import HomeBizyLink from './homBizyLink';
import HomeIntroduceLeft from './introduceLeft';
import HomeIntroduceRight from './introduceRight';
import HomeAdvantage1 from './advantage1';
import HomeAdvantage2 from './advantage2';
import HomeAdvantage3 from './advantage3';
import HomeExample from './homeExample';
import Course from '@/app/wap/home/course';
import LoginPopupBanner from '@/components/banner/LoginPopupBanner';
import { useBannerStore, BannerService } from '@/services/bannerService';
import { useAuthStore } from '@/store/authStore';

// 导入课程图片
import course1Image from '@/assets/images/course1.webp';
import course2Image from '@/assets/images/course2.webp';
import course3Image from '@/assets/images/course3.webp';

// 课程数据
const coursesData = [
  {
    image: course1Image,
    url: 'https://www.bilibili.com/video/BV1ARz1Y3Ea9?spm_id_from=333.1387.collection.video_card.click',
    title: '【直播回放】BizyAir最新功能介绍—Flux Tools、SD3.5ControlNet、SAM点选抠图 [12.03]',
    date: '2024-12-03',
  },
  {
    image: course2Image,
    url: 'https://www.bilibili.com/video/BV13tqBYfE5G?spm_id_from=333.1387.collection.video_card.click',
    title: '【直播回放】BizyAir最新功能介绍—模型社区、Flux细节节点、云节点和本地节点混跑[12.12]',
    date: '2024-12-13',
  },
  {
    image: course3Image,
    url: 'https://www.bilibili.com/video/BV1P7rzYFEeq?spm_id_from=333.1387.collection.video_card.click',
    title: '【直播回放】BizyAir社区工作流的分享和使用（纯享）',
    date: '2025-01-09',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();
  const { popupBanners, hasShownPopup, fetchBanners, markPopupShown, isPopupExpired } =
    useBannerStore();

  // 获取banner数据
  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  // 处理弹框关闭
  const handlePopupClose = () => {
    markPopupShown();
  };

  // 判断是否显示弹框（移动端不显示右上角banner）
  const shouldShowPopup = BannerService.shouldShowPopup(
    isAuthenticated,
    hasShownPopup,
    popupBanners,
    isPopupExpired()
  );

  return (
    <div className="pb-6">
      <HomeHead />

      {/* 主题部分 */}
      <div className="w-full overflow-hidden bg-cover bg-center px-4">
        <p className="text-center text-violet-600 text-4xl font-bold mt-10">BizyAir</p>
        <p className="text-center text-slate-300 text-base mt-4 px-2">
          打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题
        </p>
        <p className="text-center text-slate-300 text-base mt-2 px-2">
          内置众多精选模型与节点，
          <br />
          无需复杂配置，开箱即用
        </p>
        <p className="text-center text-slate-300 text-base mt-2 px-2">
          更支持上传自定义模型和节点，
          <br />
          满足多样化需求
        </p>

        <div className="flex justify-center mt-6 mb-8">
          <a
            className="text-white px-6 py-2 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-full flex items-center gap-2"
            href="/community"
            target="_self"
            rel="noopener noreferrer"
          >
            立即使用 BizyAir
            {/* <Image src={svgGithub} alt="" width={20} height={20} /> */}
          </a>
        </div>

        <div className="scale-99 mx-auto">
          <HomeBizyair />
        </div>
      </div>

      <div className="mt-8 px-4">
        <p className="text-center text-violet-600 text-3xl font-bold">BizyLink</p>
        <p className="text-center text-slate-300 leading-relaxed mt-4">
          BizyLink：不仅仅是一款 ComfyUI 启动器
        </p>
        <p className="text-center text-slate-300 leading-relaxed mt-2">
          BizyLink 是面向 ComfyUI + BizyAir 生态的智能启动器，让广大 AI 创作者快速上手 ComfyUI。
        </p>
        <p className="text-center text-slate-300 leading-relaxed mt-2">
          BizyLink在传统启动器基础功能之上，提供各种便捷式功能与强大的版本管理工具，简化环境配置流程。
        </p>

        <div className="flex justify-center mt-6">
          <div className="text-center">
            <a
              className="text-white px-6 py-2 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-full flex items-center"
              href="https://bizy-air.oss-cn-beijing.aliyuncs.com/bizylink/BizyLink-Setup-latest.exe"
            >
              下载 BizyLink (仅限PC客户端)
            </a>
            <p className="text-slate-300 text-xs mt-2">注意：BizyLink 目前仅支持 Windows 系统</p>
            <p className="text-slate-300 text-xs mt-1">
              访问{' '}
              <a
                href="https://github.com/siliconflow/BizyAir/"
                className="text-[#bd9cf6]"
                target="_blank"
                rel="noopener noreferrer"
              >
                BizyAir GitHub
              </a>{' '}
              获取使用方法
            </p>
          </div>
        </div>
      </div>

      <div className="scale-100 mx-auto mt-8">
        <HomeBizyLink />
      </div>
      <div className="flex flex-col px-4 mt-2">
        <div className="flex-col justify-start items-start gap-6 flex mb-8">
          <div className="px-3 border-l-2 border-[#743aed] flex-col items-start">
            <p className="text-slate-200 text-sm">一键启动 ComfyUI</p>
            <p className="text-slate-200 text-lg">
              无需用户与命令行打交道，<span className="text-[#bd9cf6]">点击即用</span>
            </p>
          </div>

          <div className="px-3 border-l-2 border-slate-600 flex-col items-start">
            <p className="text-slate-400 text-sm">自带 BizyAir 插件</p>
            <p className="text-slate-400 text-lg">
              接入强大的云节点服务，随心所欲完成 <span className="text-[#bd9cf6]">AI 内容创作</span>
            </p>
          </div>

          <div className="px-3 border-l-2 border-slate-600 flex-col items-start">
            <p className="text-slate-200 text-sm">内置版本管理工具</p>
            <p className="text-slate-200 text-lg">
              轻松升级、<span className="text-[#bd9cf6]">切换 ComfyUI版本</span>
            </p>
          </div>

          <div className="px-3 border-l-2 border-slate-600 flex-col items-start">
            <p className="text-slate-400 text-sm">支持插件管理</p>
            <p className="text-slate-400 text-lg">
              随心所欲使用<span className="text-[#bd9cf6]">各种插件</span>
            </p>
          </div>

          <div className="px-3 border-l-2 border-slate-600 flex-col items-start">
            <p className="text-slate-200 text-sm">一键加载/共享配置文件</p>
            <p className="text-slate-200 text-lg">
              好友间的插件也可以<span className="text-[#bd9cf6]">分享和收藏</span>
            </p>
          </div>
        </div>
      </div>

      {/* 介绍部分 */}
      <div className="w-full bg-cover bg-center flex flex-col mt-10 px-4 gap-6">
        <div className="w-full">
          <HomeIntroduceLeft />
        </div>
        <div className="w-full">
          <HomeIntroduceRight />
        </div>
      </div>

      {/* BizyAir优势 */}
      <div className="mt-10 px-4">
        <p className="text-slate-100 text-2xl font-semibold text-center">BizyAir优势</p>
        <div className="mt-6 flex flex-col gap-4">
          <HomeAdvantage1 />

          <HomeAdvantage2 />

          <HomeAdvantage3 />
        </div>
      </div>

      {/* 场景示例 - 使用原组件 */}
      <div className="w-full overflow-hidden px-4 mt-10">
        <p className="text-slate-100 text-2xl font-semibold text-center">场景示例</p>
        <div className="mt-6">
          <HomeExample />
        </div>
      </div>

      {/* 如何使用 */}
      <div className="mt-10 px-4">
        <p className="text-slate-100 text-2xl font-semibold text-center mb-6">如何使用 BizyAir</p>
        <div className="flex flex-col gap-4">
          {coursesData.map((course, index) => (
            <div key={index}>
              <Course
                image={course.image}
                url={course.url}
                title={course.title}
                date={course.date}
              />
            </div>
          ))}
        </div>
      </div>
      <p className="mt-8 text-center">
        <a
          href="https://space.bilibili.com/3546734179387926/lists?sid=3929471&spm_id_from=333.788.0.0"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center text-slate-200 text-sm gap-2"
        >
          更多教程
          <Image src={goToIcon} alt="" width={16} height={16} />
        </a>
      </p>

      {/* 移动设备使用指南 */}
      <div className="mt-10 px-4 bg-gray-800 ">
        <p className="text-slate-100 text-2xl font-semibold text-center py-6">移动设备使用指南</p>
        <div className="rounded-lg p-4">
          <p className="text-slate-100 text-sm leading-relaxed mb-3">
            BizyLink是Windows应用程序，无法在手机上直接使用。手机用户可以通过以下方式使用BizyAir服务：
          </p>
          <ol className="list-decimal pl-5 text-slate-100 text-sm space-y-2">
            <li>在电脑上安装BizyLink和ComfyUI，通过手机远程控制电脑操作</li>
            <li>使用支持ComfyUI的云服务平台，通过移动浏览器访问</li>
            <li>
              关注
              <a
                href="https://space.bilibili.com/3546734179387926"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#bd9cf6]"
              >
                官方B站账号
              </a>
              获取更多使用教程
            </li>
          </ol>
        </div>
      </div>

      <HomeFoot />

      {/* Banner组件 - 移动端只显示弹框banner */}
      {shouldShowPopup && <LoginPopupBanner banners={popupBanners} onClose={handlePopupClose} />}
    </div>
  );
}
