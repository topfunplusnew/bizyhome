import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../assets/css/pc/alick.css"

import ClarityInit from '@/components/pc/models/ClarityInit';

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "BizyAir：本地与云算力整合，AI设计的智能工作台",
  description: "BizyAir 智能工作台是基于本地设备与云计算资源整合的技术服务平台，通过 AI 技术为用户提供智能化的图像、视频效率工具。主要功能包括：1. 跨平台工作流使用 2. 云计算资源动态分配管理 3. 自动化任务处理解决方案  4. 平台提供智能设计模板库，用户可在线调用标准化素材进行创作。本平台不涉及UGC内容、不提供社交功能、不涉及新闻信息发布，专注为个人用户提供效率提升工具",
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
    <html lang="en" className="dark bg-black overflow-x-hidden">
      {/* <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      > */}
      <body
        className={`antialiased overflow-x-hidden`}
      >
        <ClarityInit />
        {children}
      </body>
    </html>
  );
}
