import Image from 'next/image';
import logo from '@/assets/images/logo.png';
// import appIcon1 from '@/assets/images/app-icon1.svg';
// import appIcon2 from '@/assets/images/app-icon2.svg';
// import appIcon3 from '@/assets/images/app-icon3.svg';
// import appIcon4 from '@/assets/images/app-icon4.svg';
// import appIcon5 from '@/assets/images/app-icon5.svg';
import codeIcon from '@/assets/images/code.png';
import qqIcon from '@/assets/images/qq-code.jpg';
// import footIcon from '@/assets/images/foot-icon.png';

export default function HomeFoot() {
  return (
    <div className="mt-12 bg-gray-800 pt-8 pb-4">
      <div className="px-4 mx-auto">
        <div className="flex flex-col mb-2">
          <h1 className="mb-6">
            <Image aria-hidden src={logo} alt="" width={100} height={30} />
          </h1>
        </div>

        <div className="flex justify-between items-center mb-4 px-4">
          <div>
            <p className="text-xs mb-3 font-medium">页面</p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://bizyair-price.siliconflow.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                价格
              </a>
            </p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://bizyair-docs.siliconflow.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                文档
              </a>
            </p>
          </div>

          <div>
            <p className="text-xs mb-3 font-medium">下载</p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://github.com/siliconflow/BizyAir/"
                target="_blank"
                rel="noopener noreferrer"
              >
                BizyAir
              </a>
            </p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://bizy-air.oss-cn-beijing.aliyuncs.com/bizylink/BizyLink-Setup-latest.exe"
                target="_blank"
                rel="noopener noreferrer"
              >
                BizyLink (Windows版)
              </a>
            </p>
          </div>

          <div>
            <p className="text-xs mb-3 font-medium">法律</p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://docs.siliconflow.cn/cn/legals/terms-of-service"
                target="_blank"
              >
                用户协议
              </a>
            </p>
            <p className="text-slate-400 text-xs mb-2">
              <a
                className="text-slate-400"
                href="https://docs.siliconflow.cn/cn/legals/privacy-policy"
                target="_blank"
              >
                隐私政策
              </a>
            </p>
            <p className="text-slate-400 text-xs mb-2">
              <a className="text-slate-400" href="mailto:jubao@siliconflow.cn" target="_blank">
                举报通道
              </a>
            </p>
          </div>
        </div>
        <div className="flex justify-between mb-8 px-4">
          <div>
            <p className="text-xs mb-3 font-medium">联系我们</p>
            <p className="text-slate-400 text-xs mb-2">
              <a className="text-slate-400" href="mailto:contact@siliconflow.cn" target="_blank">
                contact@siliconflow.cn
              </a>
            </p>
          </div>
        </div>
        <div className="flex gap-4 mb-8 px-4">
          <div className="text-center">
            <p className="text-slate-400 text-xs mb-4">关注官方公众号</p>
            <Image className="mx-auto w-24 h-24" src={codeIcon} alt="" width={100} height={100} />
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-xs mb-4">加入BizyAir QQ群</p>
            <Image className="mx-auto w-24 h-24" src={qqIcon} alt="" width={100} height={100} />
          </div>
        </div>
        <div className="border-t border-slate-700 pt-4 text-center">
          <p className="text-slate-500 text-xs">© 北京硅基流动科技有限公司 2025 版权所有</p>
        </div>
      </div>
    </div>
  );
}
