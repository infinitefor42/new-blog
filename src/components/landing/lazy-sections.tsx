"use client";

import dynamic from "next/dynamic";
import type { ThemeSlug } from "@/config/site";

// 懒加载非首屏组件（三个区块合并为一个 chunk）
const LandingSections = dynamic(
  () =>
    import("@/components/landing/landing-sections").then((mod) => ({
      default: mod.LandingSections,
    })),
  {
    loading: () => <div className="py-24 lg:py-32" />,
    ssr: false,
  }
);

interface LazySectionsProps {
  themeCounts: Record<ThemeSlug, number>;
}

export function LazySections({ themeCounts }: LazySectionsProps) {
  return <LandingSections themeCounts={themeCounts} />;
}
