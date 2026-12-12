"use client";

import { SkillsSection } from "./skills-section";
import { ProjectsSection } from "./projects-section";
import { ThemesSection } from "./themes-section";
import type { ThemeSlug } from "@/config/site";

// 首页三个非首屏区块聚合到同一个 chunk，避免拆成多个小文件造成请求碎片化
export function LandingSections({
  themeCounts,
}: {
  themeCounts: Record<ThemeSlug, number>;
}) {
  return (
    <>
      <SkillsSection />
      <ProjectsSection />
      <ThemesSection counts={themeCounts} />
    </>
  );
}
