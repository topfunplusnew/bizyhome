import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster"
export const metadata: Metadata = {
  title: "BizyAir：本地与云算力整合，AI设计的智能工作台 - PC版",
  description: "BizyAir 智能工作台是基于本地设备与云计算资源整合的技术服务平台，通过 AI 技术为用户提供智能化的图像、视频效率工具。",
};

export default function PCLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="pc-layout">
      {children}
      <Toaster />
    </div>
  );
} 