import Image from 'next/image';
import bizyairSloganBg from '@/assets/images/bizyair-slogan-bg.png';
import bizyairAdvertising_1 from '@/assets/images/bizyair-advertising/bizyair-advertising_1.png';
import bizyairAdvertising_2 from '@/assets/images/bizyair-advertising/bizyair-advertising_2.png';
import bizyairAdvertising_3 from '@/assets/images/bizyair-advertising/bizyair-advertising_3.png';
import bizyairAdvertising_4 from '@/assets/images/bizyair-advertising/bizyair-advertising_4.png';
import bizyairAdvertising_5 from '@/assets/images/bizyair-advertising/bizyair-advertising_5.png';

import MainLogo from './mainLogo';
import Search from './search';
import Slideshow from './slideshow';
import Navlist from './navlist';
import MbvUl from './mbvUl';
import OpenSourceEcosystem from './openSourceEcosystem';
import { Github } from 'lucide-react';
import HomeFoot from '@/components/pc/models/homeFoot';
export default function PCHomePage() {
  return (
    <div className="h-full overflow-y-auto scrollbar-custom bg-slate-950/90">
      <div className="pr-8 relative bg-slate-950/90">
        <Image
          src={bizyairSloganBg}
          height={600}
          alt="bg"
          className="absolute w-full h-[600px] object-contain object-top"
        ></Image>
        <div className="mx-auto block mt-28 w-[496px] h-[133px] relative z-10">
          <MainLogo />
        </div>
        <p className="text-center text-slate-300 mt-5 text-xl/[32px]">
          打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题
          <br />
          内置众多精选模型与节点，无需复杂配置，开箱即用，更支持上传自定义模型和节点，满足多样化需求
        </p>
        <Search />
        <Slideshow />
        <Navlist />
        <MbvUl />
        <div className="flex pt-[80px]">
          <h3 className="text-[28px] font-medium shrink-0 pr-4">ComfyUI插件</h3>
          <p className="text-base mt-2 w-full flex justify-between items-center text-slate-400">
            <span>打破硬件束缚，将云端GPU资源与本地Comfy UI无缝连接，解决本地算力不足问题</span>
            <a
              className="cursor-pointer font-bold flex items-center gap-2 hover:text-white"
              href="https://github.com/siliconflow/BizyAir/"
              target="_blank"
            >
              <span>立即使用</span>
              <Github className="w-4 h-4" />
              &gt;
            </a>
          </p>
        </div>
      </div>
      <div>
        <Image
          className="w-full h-auto mt-10"
          src={bizyairAdvertising_1}
          alt="bizyair-advertising"
          width={1052}
          quality={100}
        ></Image>
        <Image
          className="w-full h-auto"
          src={bizyairAdvertising_2}
          alt="bizyair-advertising"
          width={1052}
          quality={100}
        ></Image>
        <Image
          className="w-full h-auto"
          src={bizyairAdvertising_3}
          alt="bizyair-advertising"
          width={1052}
          quality={100}
        ></Image>
        <Image
          className="w-full h-auto"
          src={bizyairAdvertising_4}
          alt="bizyair-advertising"
          width={1052}
          quality={100}
        ></Image>
        <Image
          className="w-full h-auto"
          src={bizyairAdvertising_5}
          alt="bizyair-advertising"
          width={1052}
          quality={100}
        ></Image>
        {/* <Image
          className="w-full h-auto mt-10"
          src={bizyairAdvertising}
          alt="bizyair-advertising"
          width={1052}
          height={655}
        /> */}
      </div>
      <OpenSourceEcosystem />
      <HomeFoot />
    </div>
  );
}
