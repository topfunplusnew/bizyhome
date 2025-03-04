import Image from "next/image";
import logo from '@/assets/images/logo.png';
import appIcon1 from '@/assets/images/app-icon1.svg';
import appIcon2 from '@/assets/images/app-icon2.svg';
import appIcon3 from '@/assets/images/app-icon3.svg';
import appIcon4 from '@/assets/images/app-icon4.svg';
import appIcon5 from '@/assets/images/app-icon5.svg';
import codeIcon from '@/assets/images/code.png';
import footIcon from '@/assets/images/foot-icon.png';

export default function HomeFoot() {
  return (
    <div className="mt-24 bg-gray-800 pt-14">
      <div className="w-[1360px] mx-auto flex justify-between gap-16">
        <div className="pt-4">
          <h1>
            <Image aria-hidden src={logo} alt="" width={132} height={40} />
          </h1>
          <div className="flex gap-4 mt-20">
            <Image src={appIcon1} alt="" width={24} height={24} />
            <Image src={appIcon2} alt="" width={24} height={24} />
            <Image src={appIcon3} alt="" width={24} height={24} />
            <Image src={appIcon4} alt="" width={24} height={24} />
            <Image src={appIcon5} alt="" width={24} height={24} />
          </div>
        </div>
        <ul className="flex gap-36">
          <li>
            <p className="text-xs">页面</p>
            <p className="text-slate-400 text-sm mt-4">社区</p>
            <p className="text-slate-400 text-sm mt-4">价格</p>
            <p className="text-slate-400 text-sm mt-4">文档</p>
          </li>
          <li>
            <p className="text-xs">下载</p>
            <p className="text-slate-400 text-sm mt-4">BizyAir</p>
            <p className="text-slate-400 text-sm mt-4">BizyLink</p>
          </li>
          <li>
            <p className="text-xs">法律</p>
            <p className="text-slate-400 text-sm mt-4">用户协议</p>
            <p className="text-slate-400 text-sm mt-4">隐私政策</p>
            <p className="text-slate-400 text-sm mt-4">隐私政策</p>
          </li>
          <li>
            <p className="text-xs">联系我们</p>
            <p className="text-slate-400 text-sm mt-4">contact@siliconflow.cn</p>
            <p className="text-slate-400 text-sm mt-4">建议反馈</p>
          </li>
        </ul>
        <div>
          <p className="text-slate-400 text-sm ">关注官方公众号</p>
          <Image className="mt-5" src={codeIcon} alt="" width={112} height={112} />
        </div>
      </div>
      <div className="mt-16 border-t-[1px] border-slate-500 py-4 flex justify-between w-[1360px] mx-auto">
        <p className="text-slate-500 text-sm">© 北京硅基流动科技有限公司 2025 版权所有</p>
        <p className="text-slate-500 text-sm flex items-center gap-1">
          <Image src={footIcon} alt="" width={16} height={16} />
          京公网安备11010802044458  京ICP备2024051511号-1  增值电信业务经营许可证:京B2-20242084
        </p>
      </div>
    </div>
  );
}