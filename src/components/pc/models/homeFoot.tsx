'use client';
import Image from 'next/image';
import logo from '@/assets/images/logo.png';
import appIcon1 from '@/assets/images/app-icon1.svg';
import appIcon3 from '@/assets/images/app-icon3.svg';
// import appIcon4 from '@/assets/images/app-icon4.svg';
// import appIcon5 from '@/assets/images/app-icon5.svg';
import codeIcon from '@/assets/images/code.png';
import { cn } from '@/utils/utils';
import qqIcon from '@/assets/images/qq-code.jpg';
// import footIcon from '@/assets/images/foot-icon.png';
// import appLogo from '@/assets/images/app-logo-svg.svg';
// import footIcon from '@/assets/images/foot-icon.svg';

export default function HomeFoot({ className }: { className?: string }) {
  return (
    <div className={cn('mt-24 bg-gray-800 pt-14', className)}>
      <div className="w-[1360px] mx-auto flex justify-between gap-16">
        <div className="pt-4">
          <h1>
            <Image aria-hidden src={logo} alt="" width={132} height={40} />
          </h1>
        </div>
        <ul className="flex gap-36">
          <li>
            <p className="text-xs">页面</p>
            {/* <p className="text-slate-400 text-sm mt-4">社区</p> */}
            <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://bizyair-price.siliconflow.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                价格
              </a>
            </p>
            <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://bizyair-docs.siliconflow.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                文档
              </a>
            </p>
          </li>
          <li>
            <p className="text-xs">下载</p>
            <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://github.com/siliconflow/BizyAir/"
                target="_blank"
                rel="noopener noreferrer"
              >
                BizyAir
              </a>
            </p>
            {/* <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://bizy-air.oss-cn-beijing.aliyuncs.com/bizylink/BizyLink-Setup-latest.exe"
                target="_blank"
                rel="noopener noreferrer"
              >
                BizyLink
              </a>
            </p> */}
          </li>
          <li>
            <p className="text-xs">法律</p>
            <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://bizyair.cn/user-agreement"
                target="_blank"
              >
                用户协议
              </a>
            </p>
            <p className="text-slate-400 text-sm mt-4">
              <a
                className="text-slate-400"
                href="https://bizyair.cn/privacy-policy"
                target="_blank"
              >
                隐私政策
              </a>
            </p>
            {/* <p className="text-slate-400 text-sm mt-4">
              <a className="text-slate-400" href="mailto:jubao@siliconflow.cn" target="_blank">举报通道</a>
            </p> */}
          </li>
          <li>
            <p className="text-xs">联系我们</p>
            <p className="text-slate-400 text-sm mt-4">
              <a className="text-slate-400" href="mailto:contact@bizyair.cn" target="_blank">
                contact@bizyair.cn
              </a>
            </p>
            <div className="flex gap-4 mt-4">
              <a href="https://space.bilibili.com/3546734179387926" target="_blank">
                <Image src={appIcon1} alt="" width={24} height={24} />
              </a>
              {/* <Image src={appIcon2} alt="" width={24} height={24} /> */}
              <a
                href="https://www.xiaohongshu.com/user/profile/64747711000000000f005ee5"
                target="_blank"
              >
                <Image src={appIcon3} alt="" width={24} height={24} />
              </a>
              {/* <Image src={appIcon4} alt="" width={24} height={24} />
              <Image src={appIcon5} alt="" width={24} height={24} /> */}
            </div>
            {/* <p className="text-slate-400 text-sm mt-4">建议反馈</p> */}
          </li>
        </ul>
        <div>
          <p className="text-slate-400 text-sm ">关注官方公众号</p>
          <Image className="mt-5" src={codeIcon} alt="" width={112} height={112} />
        </div>
        <div>
          <p className="text-slate-400 text-sm ">加入BizyAir QQ群</p>
          <Image className="mt-5" src={qqIcon} alt="" width={112} height={112} />
        </div>
      </div>
      <div className="mt-16 border-t-[1px] border-slate-500 py-4 flex justify-center w-[1360px] mx-auto gap-4">
        <p className="text-slate-500 text-sm">© 北京硅基流动科技有限公司 2025 版权所有</p>
        <p className="text-slate-500 text-sm flex items-center gap-1">
          {/* <Image src={footIcon} alt="" width={16} height={16} /> */}
          {/* <a className="text-slate-500" href="https://beian.mps.gov.cn/#/query/webSearch?code=11010802044458" target="_blank" rel="noopener noreferrer">京公网安备11010802044458</a>   */}
          <a className="text-slate-300" href="https://beian.miit.gov.cn/" target="_blank">
            京ICP备2024051511号-5
          </a>
          {/* 增值电信业务经营许可证:京B2-20242084 */}
        </p>
      </div>
    </div>
  );
}
