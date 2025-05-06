import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BizyAir：本地与云算力整合，AI设计的智能工作台 - 移动版",
  description: "BizyAir 智能工作台是基于本地设备与云计算资源整合的技术服务平台，通过 AI 技术为用户提供智能化的图像、视频效率工具。",
  viewport: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover",
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent'
  }
};

export default function WAPLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="wap-layout">
      {children}
    </div>
  );
} 