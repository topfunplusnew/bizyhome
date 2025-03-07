import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../assets/css/alick.css"

import ClarityInit from '@/components/models/ClarityInit';

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "BizyAir",
  description: "打破硬件束缚，将云端 GPU 资源与本地 ComfyUI 无缝连接，解决本地算力不足问题 内置众多精选模型与节点，无需复杂配置，开箱即用 更支持上传自定义模型和节点，满足多样化需求",
};
{/* <script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "qjglf0634g");
</script> */}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark bg-black">
      {/* <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      > */}
      <body
        className={`antialiased`}
      >
        <ClarityInit />
        {children}
      </body>
    </html>
  );
}
