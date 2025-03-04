import Image from "next/image";
import bizyair from '@/assets/images/bizyair.webp';
import bizylink from '@/assets/images/bizylink.webp';
import svgGithub from '@/assets/images/github.svg';
import krita from '@/assets/images/krita.png';
import advantageIcon1 from '@/assets/images/advantage-icon1.png';
import advantageIcon2 from '@/assets/images/advantage-icon2.png';
import advantageIcon3 from '@/assets/images/advantage-icon3.png';
import course1 from '@/assets/images/course1.png';
import course2 from '@/assets/images/course2.png';
import course3 from '@/assets/images/course3.png';
import modelIcon from '@/assets/images/model-icon.svg';
import goToIcon from '@/assets/images/go-to-icon.svg';
import HomeExample from "./homeExample";
import HomeHead from "@/components/models/homeHead";
import HomeFoot from "@/components/models/homeFoot";

import { SplashCursor } from "@/components/ui/splash-cursor"


export default function HomePage() {
  return (
    <div>
      <HomeHead />
      <SplashCursor />
      <p className="h-[108px] text-center text-violet-600 text-[80px] mt-[106px]">
        BizyAir
      </p>
      <p className="text-center text-slate-100 text-xl leading-loose mt-6">
        打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题<br />
        内置众多精选模型与节点，无需复杂配置，开箱即用<br />
        更支持上传自定义模型和节点，满足多样化需求
      </p>
      <div className="flex justify-center mt-8">
        <a className="text-white text-[28px] px-10 py-2 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-[120px] justify-center items-center gap-3 inline-flex">
          立即使用 BizyAir
          <Image src={svgGithub} alt="" width={32} height={32} />
        </a>
      </div>
      <Image className="block mx-auto mt-16" src={bizyair} alt="" width={1420} height={690} />
      <div className="flex justify-center mt-16 w-[1420px] mx-auto">
        <div className="pl-7 pt-10">
          <p className="text-violet-600 text-5xl font-semibold ">BizyLink</p>
          <p className="mt-6 leading-loose">
            BizyLink：不仅仅是一款 ComfyUI 启动器<br />
            BizyLink 是面向 ComfyUI + BizyAir 生态的智能启动器，让广大 AI 创作者快速上手 ComfyUI。BizyLink在传统启动器基础功能之上，提供各种便捷式功能与强大的版本管理工具，简化环境配置流程。
          </p>
          <dl className="leading-loose">
            <dt className="my-2">产品功能</dt>
            <dd className="flex items-center gap-3">
              <span className="w-1 h-1 bg-white rounded-lg"></span>
              一键启动 ComfyUI，无需用户与命令行打交道，点击即用
            </dd>
            <dd className="flex items-center gap-3">
              <span className="w-1 h-1 bg-white rounded-lg"></span>
              自带 BizyAir 插件，接入强大的云节点服务，随心所欲完成 AI 内容创作
            </dd>
            <dd className="flex items-center gap-3">
              <span className="w-1 h-1 bg-white rounded-lg"></span>
              内置版本管理工具，轻松升级、切换 ComfyUI版本
            </dd>
            <dd className="flex items-center gap-3">
              <span className="w-1 h-1 bg-white rounded-lg"></span>
              支持插件管理，随心所欲使用各种插件
            </dd>
            <dd className="flex items-center gap-3">
              <span className="w-1 h-1 bg-white rounded-lg"></span>
              一键加载/共享配置文件，好友间的插件也可以分享和克隆
            </dd>
          </dl>
          <a className="text-white text-[28px] px-10 py-2 mt-6 bg-gradient-to-r from-[#743aed] to-[#3961ff] rounded-[120px] justify-center items-center gap-3 inline-flex">
            一键使用请下载 BizyLink
          </a>
        </div>
        <Image src={bizylink} alt="" width={740} height={574} />
      </div>

      <div className="w-full h-[682px] bg-[url('@/assets/images/mask-bg.webp')] bg-cover bg-center flex justify-center mt-24">
        <div className="w-[1360px] flex justify-between items-center gap-10">
          <div className="h-[490px] flex-1 px-6 py-4 bg-slate-800 rounded-lg shadow-[0px_12px_32px_-12px_rgba(31,38,76,0.04)] shadow-[0px_8px_24px_0px_rgba(31,38,76,0.04)] shadow-[0px_0px_1px_0px_rgba(31,38,76,0.16)] flex-col justify-start items-start gap-6 inline-flex">
            <div className="self-stretch h-16 justify-start items-center gap-4 inline-flex">
              <div className="grow shrink basis-0 text-slate-100 text-[32px] font-semibold">丰富的功能与模型支持</div>
              <div className="w-16 h-16 relative">
                <Image src={modelIcon} alt="" />
              </div>
            </div>
            <div className="self-stretch grow shrink basis-0 flex-col justify-start items-start gap-6 flex">
              <div className="self-stretch text-slate-200 text-base leading-7">在功能和模型支持方面，BizyAir 表现得极为出色。它支持 sd3.5、sdxl、controlnet、flux 等多种主流模型和节点，用户无需手动搭建复杂的工作流程，就能轻松实现多种创意效果。</div>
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
          <div className="h-[490px] flex-1 px-6 py-4 bg-slate-800 rounded-lg shadow-[0px_12px_32px_-12px_rgba(31,38,76,0.04)] shadow-[0px_8px_24px_0px_rgba(31,38,76,0.04)] shadow-[0px_0px_1px_0px_rgba(31,38,76,0.16)] flex-col justify-start items-start gap-6 inline-flex">
            <div className="self-stretch h-16 justify-start items-center gap-4 inline-flex">
              <div className="grow shrink basis-0 text-slate-100 text-[32px] font-semibold">常用设计软件之间的互联</div>
              <div className="w-[65.56px] h-16 relative">
                <div className="w-[11.31px] h-[0px] left-[20.56px] top-[38px] absolute origin-top-left rotate-45 border-2 border-violet-600"></div>
                <div className="w-[38.24px] h-[38.24px] left-[-12.44px] top-[6px] absolute opacity-90 bg-violet-600 rounded-full" />
                <div className="w-[23px] h-[23px] left-[26.56px] top-[40px] absolute bg-[#cbd4f9] rounded-full" />
              </div>
            </div>
            <div className="self-stretch h-[54px] flex-col justify-start items-start gap-4 flex">
              <div className="self-stretch h-[54px] text-slate-200 text-base leading-7">在Photoshop，Krita，Blender中可以使用BizyAir算力，调用Flux,SD3.5等，达到既开即用。</div>
            </div>
            <div className="self-stretch h-[260px] pt-[60px] flex-col justify-center items-center flex">
              <div data-svg-wrapper className="relative">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M31.0147 40H15.9995V12H49.9995C57.7315 12 63.9995 18.268 63.9995 26C63.9995 33.732 57.7315 40 49.9995 40H43.9603C44.3231 39.3769 44.6004 38.9029 44.7924 38.578C45.0971 38.0624 45.6987 37.0584 46.5972 35.5663C47.4957 34.0741 48.0933 33.0819 48.3901 32.5897C48.687 32.0975 49.3902 30.9452 50.4995 29.1327C51.6088 27.3202 52.3432 26.117 52.7027 25.5233C52.6558 25.3045 52.3902 24.996 51.9058 24.5975C51.4214 24.1991 50.9995 23.9999 50.6401 23.9999H39.1792C36.8269 29.278 34.1054 34.6114 31.0147 40ZM31.0147 40H15.9995V68H49.9995C57.7315 68 63.9995 61.732 63.9995 54C63.9995 46.2683 57.7315 40 49.9995 40H43.9603C43.7475 40.3654 43.5053 40.7821 43.2339 41.25C42.4995 42.5155 41.9605 43.4608 41.6167 44.0857L40.1401 46.7343C39.5152 47.8592 38.9839 48.8475 38.5464 49.6991C38.1089 50.5506 37.6128 51.5154 37.0581 52.5937C36.5034 53.6718 35.9526 54.7733 35.4058 55.8983H24.062C23.687 55.8983 23.2495 55.6912 22.7495 55.2771C22.2495 54.863 21.9995 54.5545 21.9995 54.3514C25.2904 49.525 28.2955 44.741 31.0147 40ZM26.2183 25.6639C25.562 28.2577 24.9995 31.7889 24.5308 36.2577C24.8589 36.2577 25.2378 36.0624 25.6675 35.6717C26.0972 35.2811 26.398 34.953 26.5699 34.6874C29.6167 30.453 33.0855 26.8905 36.9761 23.9999H28.1167C27.8355 23.9999 27.48 24.1991 27.0503 24.5975C26.6206 24.996 26.3433 25.3514 26.2183 25.6639ZM48.2026 54.2109C48.8432 51.4451 49.3979 47.8905 49.8667 43.5469C49.5543 43.5469 49.191 43.7265 48.7769 44.0857C48.3628 44.4451 48.0464 44.7733 47.8275 45.0703C44.687 49.4764 41.2183 53.0857 37.4214 55.8983H46.2807C46.562 55.8983 46.9175 55.6951 47.3472 55.2889C47.7769 54.8826 48.0621 54.5232 48.2026 54.2109Z" fill="#743AED" />
                </svg>
              </div>
              <div data-svg-wrapper className="relative">
                <svg width="308" height="64" viewBox="0 0 308 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0.723262 60.8143C0.620705 61.0707 0.745413 61.3617 1.0018 61.4642L5.17995 63.1355C5.43634 63.2381 5.72733 63.1133 5.82988 62.857C5.93244 62.6006 5.80773 62.3096 5.55134 62.207L1.83743 60.7215L3.323 57.0076C3.42555 56.7512 3.30085 56.4602 3.04445 56.3576C2.78806 56.2551 2.49708 56.3798 2.39452 56.6362L0.723262 60.8143ZM140.991 0.540427L0.99054 60.5404L1.38446 61.4596L141.384 1.45957L140.991 0.540427Z" fill="#94A3B8" />
                  <path d="M307.277 60.8143C307.379 61.0707 307.255 61.3617 306.998 61.4642L302.82 63.1355C302.564 63.2381 302.273 63.1133 302.17 62.857C302.068 62.6006 302.192 62.3096 302.449 62.207L306.163 60.7215L304.677 57.0076C304.574 56.7512 304.699 56.4602 304.956 56.3576C305.212 56.2551 305.503 56.3798 305.605 56.6362L307.277 60.8143ZM167.009 0.540427L307.009 60.5404L306.616 61.4596L166.616 1.45957L167.009 0.540427Z" fill="#94A3B8" />
                  <path d="M152.584 52.3536C152.779 52.5488 153.096 52.5488 153.291 52.3536L156.473 49.1716C156.668 48.9763 156.668 48.6597 156.473 48.4645C156.278 48.2692 155.961 48.2692 155.766 48.4645L152.938 51.2929L150.109 48.4645C149.914 48.2692 149.597 48.2692 149.402 48.4645C149.207 48.6597 149.207 48.9763 149.402 49.1716L152.584 52.3536ZM152.438 1V52H153.438V1H152.438Z" fill="#94A3B8" />
                </svg>
              </div>
              <div className="justify-center items-center gap-[120px] inline-flex">
                <div data-svg-wrapper className="relative">
                  <svg width="76" height="62" viewBox="0 0 76 62" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M39.6211 34.2004C39.7632 31.6655 41.0045 29.4322 42.8772 27.8491C44.7136 26.2941 47.1855 25.3438 49.8826 25.3438C52.577 25.3438 55.0489 26.2941 56.8867 27.8491C58.758 29.4322 59.9993 31.6655 60.1427 34.1977C60.2848 36.8023 59.2379 39.2219 57.4014 41.0154C55.5288 42.8399 52.8652 43.9847 49.8826 43.9847C46.9 43.9847 44.2311 42.8399 42.3597 41.0154C40.5219 39.2219 39.4777 36.8023 39.6211 34.2004Z" fill="#265787" />
                    <path d="M23.2782 39.966C23.2956 40.9579 23.612 42.8856 24.0865 44.391C25.0838 47.5773 26.7755 50.525 29.1294 53.1229C31.545 55.7932 34.5196 57.938 37.9553 59.4608C41.5666 61.06 45.4794 61.875 49.5438 61.8683C53.6015 61.863 57.5144 61.0318 61.1257 59.4206C64.5614 57.883 67.5332 55.7289 69.9448 53.0573C72.2973 50.4487 73.9864 47.4956 74.9864 44.3092C75.4891 42.6993 75.8068 41.0652 75.9341 39.4258C76.0588 37.8105 76.0065 36.1925 75.7773 34.5759C75.3296 31.4257 74.2397 28.4699 72.5614 25.7755C71.0266 23.2996 69.048 21.1321 66.6954 19.3077L66.7008 19.3036L42.9593 1.07427C42.9379 1.05818 42.9204 1.04078 42.8977 1.02604C41.34 -0.169683 38.7207 -0.165655 37.0075 1.03275C35.2756 2.24455 35.0772 4.24856 36.6188 5.51265L36.6121 5.51935L46.5143 13.5717L16.3331 13.6039H16.2929C13.7982 13.6066 11.4001 15.2433 10.9256 17.3117C10.4376 19.4189 12.132 21.1669 14.7258 21.1763L14.7218 21.1857L30.0195 21.1562L2.72172 42.1094C2.68687 42.1349 2.64933 42.1617 2.61716 42.1872C0.0420699 44.1591 -0.790357 47.4379 0.83164 49.513C2.47777 51.6229 5.97779 51.6269 8.57969 49.5251L23.4779 37.3319C23.4779 37.3319 23.2608 38.978 23.2782 39.966ZM61.5613 45.4781C58.4916 48.6055 54.194 50.379 49.5438 50.3883C44.8869 50.3964 40.5893 48.639 37.5196 45.517C36.0196 43.9955 34.9177 42.2448 34.2381 40.3802C33.5718 38.5478 33.3131 36.6027 33.4847 34.6402C33.6469 32.722 34.218 30.8922 35.1295 29.2367C36.025 27.6093 37.2582 26.1388 38.781 24.8948C41.7649 22.4632 45.5639 21.1468 49.5371 21.1414C53.5144 21.1361 57.3106 22.4404 60.2973 24.864C61.8174 26.1026 63.0493 27.5678 63.9448 29.1925C64.8603 30.8466 65.4273 32.6697 65.5962 34.5933C65.7651 36.5531 65.5064 38.4955 64.8402 40.3293C64.1592 42.1993 63.0613 43.9499 61.5613 45.4781Z" fill="#EA7600" />
                  </svg>
                </div>
                <div data-svg-wrapper>
                  <svg width="76" height="76" viewBox="0 0 76 76" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_3_2736)">
                      <path d="M13.4583 0.944098H62.5417C64.3095 0.942431 66.0603 1.28946 67.6939 1.96532C69.3275 2.64118 70.8118 3.63261 72.0619 4.88286C73.3119 6.13312 74.3032 7.61765 74.9789 9.2515C75.6547 10.8854 76.0017 12.6365 76 14.4046V61.5954C76.0017 63.3635 75.6547 65.1146 74.9789 66.7485C74.3032 68.3823 73.3119 69.8669 72.0619 71.1171C70.8118 72.3674 69.3275 73.3588 67.6939 74.0347C66.0603 74.7105 64.3095 75.0576 62.5417 75.0559H13.4583C11.6905 75.0576 9.93968 74.7105 8.30609 74.0347C6.67249 73.3588 5.1882 72.3674 3.93814 71.1171C2.68809 69.8669 1.69682 68.3823 1.02107 66.7485C0.345313 65.1146 -0.00166023 63.3635 5.97257e-06 61.5954V14.4046C-0.00166023 12.6365 0.345313 10.8854 1.02107 9.2515C1.69682 7.61765 2.68809 6.13312 3.93814 4.88286C5.1882 3.63261 6.67249 2.64118 8.30609 1.96532C9.93968 1.28946 11.6905 0.942431 13.4583 0.944098Z" fill="#001E36" />
                      <path d="M17.1 52.9174V20.3272C17.1 20.1055 17.195 19.9788 17.4166 19.9788C17.955 19.9788 18.4616 19.9788 19.19 19.9472C19.9183 19.9155 20.7416 19.9155 21.5966 19.8838C22.4516 19.8522 23.37 19.8522 24.3516 19.8205C25.3333 19.7888 26.2833 19.7888 27.2333 19.7888C29.83 19.7888 31.9833 20.1055 33.7566 20.7706C35.3463 21.3106 36.7958 22.1977 38 23.3677C39.0204 24.3916 39.8088 25.623 40.3116 26.9783C40.791 28.2982 41.0374 29.6913 41.04 31.0956C41.04 33.8194 40.4066 36.0681 39.14 37.8417C37.8674 39.6129 36.0907 40.9594 34.0416 41.7056C31.8883 42.4974 29.5133 42.7825 26.9166 42.7825C26.1566 42.7825 25.65 42.7825 25.3333 42.7508C25.0166 42.7191 24.5733 42.7191 23.9716 42.7191V52.8858C23.9787 52.9379 23.9752 52.9909 23.9614 53.0416C23.9476 53.0924 23.9238 53.1398 23.8913 53.1812C23.8588 53.2225 23.8184 53.2569 23.7723 53.2824C23.7263 53.3078 23.6756 53.3237 23.6233 53.3292H17.48C17.2266 53.3292 17.1 53.2025 17.1 52.9174ZM24.0033 26.0915V36.7332C24.4466 36.7649 24.8583 36.7965 25.2383 36.7965H26.9166C28.1529 36.798 29.3817 36.6056 30.5583 36.2264C31.5678 35.9295 32.4697 35.3465 33.155 34.5478C33.82 33.756 34.1366 32.6792 34.1366 31.2856C34.1664 30.2959 33.9138 29.3182 33.4083 28.4669C32.8803 27.6445 32.1038 27.0121 31.1916 26.6616C30.0028 26.1959 28.7308 25.9803 27.455 26.0281C26.6316 26.0281 25.9033 26.0281 25.3016 26.0598C24.8688 26.0315 24.4343 26.0421 24.0033 26.0915Z" fill="#31A8FF" />
                      <path d="M60.8 34.8011C59.8439 34.2975 58.82 33.9348 57.76 33.7243C56.5959 33.4606 55.4069 33.3226 54.2134 33.3125C53.5725 33.2904 52.9319 33.3652 52.3134 33.5342C51.9189 33.6163 51.5691 33.8421 51.3317 34.1677C51.1717 34.4247 51.0842 34.7201 51.0784 35.0228C51.0931 35.3241 51.2041 35.6128 51.395 35.8463C51.6952 36.1984 52.0608 36.4888 52.4717 36.7014C53.2 37.0815 53.96 37.4299 54.72 37.7466C56.4309 38.3226 58.0678 39.0987 59.5967 40.0586C60.6366 40.7126 61.4966 41.6163 62.0984 42.6874C62.6072 43.6978 62.8575 44.8186 62.8267 45.9496C62.8524 47.4465 62.4216 48.9158 61.5917 50.1619C60.7084 51.4262 59.476 52.4057 58.045 52.9807C56.4934 53.6458 54.5934 53.9942 52.3134 53.9942C50.8677 54 49.4251 53.8621 48.0067 53.5824C46.8898 53.3894 45.8036 53.0486 44.7767 52.5689C44.6663 52.5135 44.5745 52.4271 44.5126 52.3201C44.4507 52.2132 44.4214 52.0905 44.4284 51.9672V46.4563C44.4256 46.4022 44.4357 46.3482 44.4577 46.2987C44.4797 46.2491 44.513 46.2055 44.555 46.1713C44.5996 46.1453 44.6514 46.1343 44.7028 46.14C44.7541 46.1457 44.8022 46.1678 44.84 46.2029C46.0599 46.9222 47.3848 47.4458 48.7667 47.7548C49.9868 48.0724 51.2426 48.232 52.5034 48.2299C53.7067 48.2299 54.5617 48.0716 55.1317 47.7865C55.3859 47.6691 55.6014 47.4815 55.7528 47.2459C55.9043 47.0103 55.9854 46.7364 55.9867 46.4563C55.9867 46.0129 55.7334 45.6012 55.2267 45.1894C54.72 44.7777 53.675 44.3026 52.1234 43.7009C50.5316 43.1399 49.0199 42.3733 47.6267 41.4205C46.6344 40.7132 45.8123 39.7935 45.22 38.7284C44.7147 37.7281 44.4645 36.6183 44.4917 35.4979C44.4964 34.1464 44.8685 32.8217 45.5684 31.6656C46.3728 30.3942 47.5275 29.3823 48.8934 28.7518C50.3817 27.9917 52.25 27.6433 54.4984 27.6433C55.8124 27.6437 57.1247 27.7389 58.425 27.9284C59.36 28.0549 60.2751 28.2997 61.1484 28.6568C61.2875 28.7061 61.4014 28.8086 61.465 28.9419C61.5015 29.0655 61.5228 29.1931 61.5284 29.3219V34.4844C61.5289 34.5459 61.5148 34.6067 61.4873 34.6618C61.4597 34.7168 61.4196 34.7646 61.37 34.8011C61.1858 34.8674 60.9843 34.8674 60.8 34.8011Z" fill="#31A8FF" />
                    </g>
                    <defs>
                      <clipPath id="clip0_3_2736">
                        <rect width="76" height="74.1118" fill="white" transform="translate(0 0.944092)" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <Image src={krita} alt="" width={80} height={80} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">BizyAir优势</p>
      <div className="mt-10 w-[1360px] mx-auto flex justify-between gap-6">
        <div className="flex-1 h-[460.72px] p-8 bg-[#e5f7ff]/10 rounded-lg flex-col justify-start items-start gap-4 inline-flex">
          <Image className="w-full h-40" src={advantageIcon1} alt="" />
          <div className="self-stretch text-slate-100 text-[32px] font-semibold">无需搭建复杂环境</div>
          <div className="self-stretch text-slate-200 text-base leading-loose">API 之间由于接口规范、数据格式等诸多因素限制，往往不可组合使用，极大地局限了创作者的发挥空间。与之相反，BizyAir 模型可自由组合。增加了用户的使用ComfyUI的自由程度和开放度。</div>
        </div>

        <div className="flex-1 h-[460.72px] p-8 bg-[#f3effd]/10 rounded-lg border border-white/10 flex-col justify-start items-start gap-4 inline-flex">
          <Image className="w-full h-40" src={advantageIcon2} alt="" />
          <div className="self-stretch text-slate-100 text-[32px] font-semibold">简化操作流程</div>
          <div className="self-stretch text-slate-200 text-base leading-loose">对于不熟悉编程和 API 调用的用户来说，BizyAir 通过可视化的节点操作，让用户无需编写代码即可实现各种功能，降低了使用门槛，使操作更加直观和便捷。</div>
        </div>

        <div className="flex-1 h-[460.72px] p-8 bg-[#eff2ff]/10 rounded-lg border border-white/10 flex-col justify-start items-start gap-4 inline-flex">
          <Image className="w-full h-40" src={advantageIcon3} alt="" />
          <div className="self-stretch text-slate-100 text-[32px] font-semibold">一站式解决方案</div>
          <div className="self-stretch text-slate-200 text-base leading-loose">不仅仅是提供接口，还集成了一系列的功能和资源，如预加载的模型、工作流等，是一个综合性的解决方案，而 API 通常只是提供了基本的接口，需要用户自己去整合和开发更多的功能。</div>
        </div>
      </div>

      <div className="w-full overflow-hidden pb-10 bg-[url('@/assets/images/mask-bg.webp')] bg-cover bg-center mt-24">
        <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">场景示例</p>
        <div className="mt-12">
          <HomeExample />
        </div>
      </div>
      <p className="mt-24 text-slate-100 text-5xl font-semibold text-center">如何使用 BizyAir</p>
      <ul className="flex justify-between gap-10 mt-10 w-[1360px] mx-auto">
        <li className="flex-1">
          <a href="https://www.bilibili.com/video/BV1UrxseGEZn/?spm_id_from=333.1387.collection.video_card.click" target="_blank" rel="noopener noreferrer">
            <Image className="w-full h-[236px]" src={course1} alt="" />
            <span className="text-2xl mt-3 block">ComfyUI & BizyAir教程1—文生图工作流搭建</span>
            <span className="text-sm text-slate-400 mt-3 block">2024-09-30</span>
          </a>
        </li>
        <li className="flex-1">
          <a href="https://www.bilibili.com/video/BV1WP2nY9Ee5/?spm_id_from=333.1387.collection.video_card.click" target="_blank" rel="noopener noreferrer">
            <Image className="w-full h-[236px]" src={course2} alt="" />
            <span className="block text-2xl mt-3">ComfyUI & BizyAir教程2—大语言模型人工智能助手SiliconLLM</span>
            <span className="block text-sm text-slate-400 mt-3">2024-10-08</span>
          </a>
        </li>
        <li className="flex-1">
          <a href="https://www.bilibili.com/video/BV1Dv23YrEi5/?spm_id_from=333.1387.collection.video_card.click" target="_blank" rel="noopener noreferrer">
            <Image className="w-full h-[236px]" src={course3} alt="" />
            <span className="block text-2xl mt-3">ComfyUI & BizyAir教程3—云端上传和运行FLUX LoRA</span>
            <span className="block text-sm text-slate-400 mt-3">2024-10-11</span>
          </a>
        </li>
      </ul> 
      <p className="mt-14 text-center">
        <a href="https://space.bilibili.com/3546734179387926/lists?sid=3929471&spm_id_from=333.788.0.0" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center text-slate-200 text-base gap-2">
          更多教程
          <Image src={goToIcon} alt="" width={20} height={20} />
        </a>
      </p>
      <HomeFoot />
    </div>
  );
}
