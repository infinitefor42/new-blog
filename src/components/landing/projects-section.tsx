"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { FiGithub, FiArrowUpRight, FiPlay } from "react-icons/fi";
import { appleEasing, createContainerVariants, createCardVariants } from "@/lib/animations";
import { siteConfig } from "@/config/site";
import { BorderGlow } from "@/components/common/border-glow";

const containerVariants = createContainerVariants(0.12);
const cardVariants = createCardVariants(0.7, 40);

export function ProjectsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="projects" className="py-24 lg:py-32 relative scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <div className="text-center mb-16">
            <motion.h2
              variants={cardVariants}
              className="font-song text-3xl sm:text-4xl lg:text-5xl font-bold text-ink-black dark:text-rice-white mb-3"
            >
              {siteConfig.projects.title}
            </motion.h2>
            <motion.p
              variants={cardVariants}
              className="text-lg text-brand-strong transition-colors duration-300"
            >
              {siteConfig.projects.subtitle}
            </motion.p>
            <motion.div
              variants={cardVariants}
              className="w-16 h-0.5 bg-warm-gray dark:bg-warm-gray-dark mx-auto rounded-full mt-6"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {siteConfig.projects.cards.map((project) => (
              <motion.article
                key={project.name}
                variants={cardVariants}
                whileHover={{ y: -8, transition: { duration: 0.4, ease: appleEasing } }}
              >
                <BorderGlow
                  className="glass-card glass-card--static glass-card--landing marquee-border overflow-hidden group cursor-pointer rounded-[20px]"
                >
                {/* 图片区域 */}
                <div className="relative h-40 sm:h-44 bg-gradient-to-br from-warm-gray/20 to-warm-gray/10 dark:from-warm-gray/10 dark:to-warm-gray/5 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl opacity-20 group-hover:opacity-30 transition-opacity duration-500 select-none">
                      {project.emoji}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                {/* 内容区域 */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-song text-xl font-bold text-ink-black dark:text-rice-white mb-1">
                        {project.name}
                      </h3>
                      <p className="text-sm text-ink-gray/50 dark:text-rice-white-dim/50">
                        {project.nameEn}
                      </p>
                    </div>
                    <FiArrowUpRight className="w-5 h-5 text-ink-gray/30 dark:text-rice-white-dim/30 group-hover:text-ink-black dark:group-hover:text-rice-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                  </div>

                  <p className="text-sm text-ink-gray/70 dark:text-rice-white-dim/70 mb-5 line-clamp-2">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-xs font-medium
                          bg-ink-black/[0.04] dark:bg-rice-white/[0.06]
                          text-ink-gray/70 dark:text-rice-white-dim/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {project.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-ink-gray/60 dark:text-rice-white-dim/60
                            hover:text-ink-black dark:hover:text-rice-white transition-colors duration-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {link.icon === "github" && <FiGithub className="w-4 h-4" />}
                          {link.icon === "play" && <FiPlay className="w-4 h-4" />}
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                </BorderGlow>
              </motion.article>
            ))}

            {/* 未完待续：占住「第三件作品」的位置，做成虚线的空槽位而不是卡片，
                以后真项目上线时直接把它替换掉即可 */}
            <motion.div variants={cardVariants} className="md:col-span-2">
              <div
                className="flex flex-col items-center gap-4 rounded-[20px] border border-dashed
                  border-warm-gray/50 px-6 py-7 text-center
                  dark:border-warm-gray-dark/50
                  sm:flex-row sm:gap-5 sm:text-left"
              >
                <span className="select-none text-2xl opacity-25">✨</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-center gap-x-2 sm:justify-start">
                    <h3 className="font-song text-lg font-bold text-ink-black/55 dark:text-rice-white/50">
                      未完待续
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-gray/35 dark:text-rice-white-dim/30">
                      To be continued
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-ink-gray/50 dark:text-rice-white-dim/45">
                    下一件作品正在打磨中，敬请期待
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-full border border-warm-gray/50 px-3 py-1 text-xs
                    text-ink-gray/45 dark:border-warm-gray-dark/50 dark:text-rice-white-dim/40"
                >
                  Coming soon
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
