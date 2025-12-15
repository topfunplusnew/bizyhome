'use client';
// import Image from 'next/image';
import homeNavLisBg1 from '@/assets/images/home-nav-lis-bg1.png';
import homeNavLisBg2 from '@/assets/images/home-nav-lis-bg2.png';
import homeNavLisBg3 from '@/assets/images/home-nav-lis-bg3.png';
import homeNavLisBg4 from '@/assets/images/home-nav-lis-bg4.png';
import arrowIcon from '@/assets/images/document_arrow.svg';
import { useRouter } from 'next/navigation';
export default function Navlist() {
  const router = useRouter();
  return (
    <div>
      <ul className="flex justify-between gap-5 mt-[42px]">
        <li
          className="group relative flex-1 cursor-pointer transition-all"
          onClick={() => router.push('/community')}
        >
          <img
            src={homeNavLisBg1.src}
            className="block w-full h-full"
            alt="bg"
            width={256}
            height={130}
          />
          <div className="absolute top-0 left-0 w-full h-full flex flex-col">
            <p className="pr-16 pl-4 text-base flex-1 flex items-center">
              基于ComfyUI工作流打造，即开即用
            </p>
            <div className="flex-1 flex items-center pl-4">
              <span className="home-btn-in-img inline-flex items-center gap-2 w-auto text-center py-2 px-4 bg-slate-500 rounded-lg group-hover:bg-slate-400 cursor-pointer select-none transition-colors">
                AI应用
                <span className="arrow w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </span>
            </div>
          </div>
        </li>
        <li
          className="group relative flex-1 cursor-pointer transition-all"
          onClick={() => router.push('/community?path=models')}
        >
          <img
            src={homeNavLisBg2.src}
            className="block w-full h-full"
            alt="bg"
            width={256}
            height={130}
          />
          <div className="absolute top-0 left-0 w-full h-full flex flex-col">
            <p className="pr-16 pl-4 text-base flex-1 flex items-center">
              最新模型，供你选择 &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;{' '}
            </p>
            <div className="flex-1 flex items-center pl-4">
              <span className="home-btn-in-img inline-flex items-center gap-2 w-auto text-center py-2 px-4 bg-slate-500 rounded-lg group-hover:bg-slate-400 cursor-pointer select-none transition-colors">
                模型
                <span className="arrow w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </span>
            </div>
          </div>
        </li>
        <li
          className="group relative flex-1 cursor-pointer transition-all"
          onClick={() => router.push('/community?path=publicity')}
        >
          <img
            src={homeNavLisBg3.src}
            className="block w-full h-full"
            alt="bg"
            width={256}
            height={130}
          />
          <div className="absolute top-0 left-0 w-full h-full flex flex-col">
            <p className="pr-16 pl-4 text-base flex-1 flex items-center">
              来自全球专业创作者的分享 &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;{' '}
            </p>
            <div className="flex-1 flex items-center pl-4">
              <span className="home-btn-in-img inline-flex items-center gap-2 w-auto text-center py-2 px-4 bg-slate-500 rounded-lg group-hover:bg-slate-400 cursor-pointer select-none transition-colors">
                工作流
                <span className="arrow w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </span>
            </div>
          </div>
        </li>
        <li
          className="group relative flex-1 cursor-pointer transition-all"
          onClick={() => router.push('/community?path=mcp')}
        >
          <img
            src={homeNavLisBg4.src}
            className="block w-full h-full"
            alt="bg"
            width={256}
            height={130}
          />
          <div className="absolute top-0 left-0 w-full h-full flex flex-col">
            <p className="pr-16 pl-4 text-base flex-1 flex items-center">
              快速配置，随时调用 &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
              &nbsp; &nbsp;{' '}
            </p>
            <div className="flex-1 flex items-center pl-4">
              <span className="home-btn-in-img inline-flex items-center gap-2 w-auto text-center py-2 px-4 bg-slate-500 rounded-lg group-hover:bg-slate-400 cursor-pointer select-none transition-colors">
                MCP
                <span className="arrow w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </span>
            </div>
          </div>
        </li>
      </ul>
      <style jsx>{`
        .arrow {
          mask: url(${arrowIcon.src}) no-repeat center center;
          mask-size: 100% 100%;
          background-color: transparent;
          display: none;
        }
        .group:hover .arrow {
          background-color: white;
          display: block;
        }
        .home-btn-in-img {
          text-align: center;
          padding: 8px 28px;
        }
        .group:hover .home-btn-in-img {
          padding: 8px 16px;
        }
      `}</style>
    </div>
  );
}
