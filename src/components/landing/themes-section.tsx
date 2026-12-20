"use client";

import { useRef, type ComponentType } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { siteConfig, type ThemeSlug } from "@/config/site";
import { appleEasing, createContainerVariants, createCardVariants } from "@/lib/animations";
import { BorderGlow } from "@/components/common/border-glow";
import { CreateArt, ExploreArt, PossibleArt } from "./chapter-art";

const containerVariants = createContainerVariants();
const cardVariants = createCardVariants();

/** 每个主题对应的插图（slug 与 siteConfig.themes.items 一致） */
const ART: Record<ThemeSlug, ComponentType<{ className?: string }>> = {
  explore: ExploreArt,
  create: CreateArt,
  possible: PossibleArt,
};

interface ThemesSectionProps {
  /** 构建期统计好的各主题文章数，由首页服务端组件传入 */
  counts: Record<ThemeSlug, number>;
}

/**
 * 首页收尾区块：三个无限（探索 → 创造 → 可能）的三张主题卡。
 * 文章按「分类含项目 / 标签含随笔 / 其余」的规则自动归档，卡片数字随文章增减自动变化。
 */
export function ThemesSection({ counts }: ThemesSectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative py-24 lg:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <div className="mb-16 text-center">
            <motion.h2
              variants={cardVariants}
              className="font-song text-3xl sm:text-4xl lg:text-5xl font-bold text-ink-black dark:text-rice-white mb-3"
            >
              {siteConfig.themes.title}
            </motion.h2>
            <motion.p
              variants={cardVariants}
              className="text-lg text-brand-strong transition-colors duration-300"
            >
              {siteConfig.themes.subtitle}
            </motion.p>
            <motion.div
              variants={cardVariants}
              className="w-16 h-0.5 bg-warm-gray dark:bg-warm-gray-dark mx-auto rounded-full mt-6"
            />
          </div>

          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
            {siteConfig.themes.items.map((theme, index) => {
              const Art = ART[theme.slug];
              return (
                <motion.article
                  key={theme.slug}
                  variants={cardVariants}
                  whileHover={{ y: -8, transition: { duration: 0.4, ease: appleEasing } }}
                  className="group"
                >
                  <Link
                    href={theme.href}
                    className="block h-full rounded-[20px]
                      focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-ink-black/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-bg
                      dark:focus-visible:ring-rice-white/40 dark:focus-visible:ring-offset-ink-deep"
                  >
                    {/* marquee-border：与项目卡片一致的暗色流动描边（亮弧循环绕行，联动主题色） */}
                    <BorderGlow className="marquee-border h-full rounded-[20px]">
                      <div className="glass-card glass-card--static glass-card--landing flex h-full flex-col p-6">
                        <div className="flex items-center justify-between font-mono text-xs text-ink-gray/60 dark:text-rice-white-dim/60">
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <span>
                            {counts[theme.slug]} {theme.unit}
                          </span>
                        </div>

                        <div
                          className="mx-auto my-5 w-full max-w-[240px] text-ink-black/65 transition-transform duration-500 group-hover:scale-[1.03] dark:text-rice-white/50"
                          style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
                        >
                          <Art />
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-song text-xl font-bold text-ink-black transition-colors duration-300 group-hover:text-ink-gray dark:text-rice-white dark:group-hover:text-rice-white-dim">
                              {theme.name}
                            </h3>
                            <p className="mt-1.5 text-sm text-ink-gray/70 dark:text-rice-white-dim/70">
                              {theme.subtitle}
                            </p>
                          </div>
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                              bg-ink-black/[0.05] dark:bg-rice-white/[0.08]
                              transition-all duration-500
                              group-hover:bg-ink-black dark:group-hover:bg-rice-white"
                            style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
                          >
                            <FiArrowUpRight
                              className="h-3.5 w-3.5 text-ink-gray/60 dark:text-rice-white-dim/60
                                transition-colors duration-300 group-hover:text-paper-bg dark:group-hover:text-ink-deep"
                            />
                          </span>
                        </div>
                      </div>
                    </BorderGlow>
                  </Link>
                </motion.article>
              );
            })}
          </div>

          <motion.div variants={cardVariants} className="text-center mt-12">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl
                border border-warm-gray/40 dark:border-warm-gray-dark/40
                text-ink-black dark:text-rice-white font-medium
                transition-all duration-500
                hover:bg-ink-black/5 dark:hover:bg-rice-white/5
                hover:border-warm-gray/60 dark:hover:border-warm-gray-dark/60
                hover:shadow-lg hover:shadow-ink-black/5 dark:hover:shadow-rice-white/5
                active:scale-[0.98]"
              style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
            >
              浏览最新文章
              <FiArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
