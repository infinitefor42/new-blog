"use client";

import dynamic from "next/dynamic";
import type { ThemeSlug } from "@/config/site";

// 懒加载非首屏组件（三个区块合并为一个 chunk）。
// 注意不要加 ssr: false——静态导出的 HTML 里必须包含这些内容，
// 否则爬虫抓不到首页主体文字、无 JS 时页面只剩 Hero，加载时还会出现空白占位。
const LandingSections = dynamic(
  () =>
    import("@/components/landing/landing-sections").then((mod) => ({
      default: mod.LandingSections,
    })),
  {
    loading: () => <div className="py-24 lg:py-32" />,
  }
);

interface LazySectionsProps {
  themeCounts: Record<ThemeSlug, number>;
}

export function LazySections({ themeCounts }: LazySectionsProps) {
  return <LandingSections themeCounts={themeCounts} />;
}
