"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiCalendar, FiClock, FiTag, FiArrowRight } from "react-icons/fi";
import type { PostPreview } from "@/lib/posts";
import { appleEasing } from "@/lib/animations";
import { BorderGlow } from "@/components/common/border-glow";

interface BlogCardProps {
  post: PostPreview;
  index: number;
  /** 构建期格式化好的日期文本（避免客户端 toLocaleDateString 造成水合不一致） */
  dateLabel: string;
}

export function BlogCard({ post, index, dateLabel }: BlogCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{
        opacity: { duration: 0.3, delay: index * 0.05 },
        y: { duration: 0.4, delay: index * 0.05, ease: appleEasing },
      }}
      className="group"
    >
      <Link
        href={`/blog/${post.slug}`}
        className="block h-full rounded-3xl
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-ink-black/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-bg
          dark:focus-visible:ring-rice-white/40 dark:focus-visible:ring-offset-ink-deep"
      >
        <BorderGlow
          className="glass-card overflow-hidden h-full rounded-3xl"
        >
          <div
            className="p-6 sm:p-8 relative h-full"
            style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
          >
          {/* 标签 */}
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs
                  bg-ink-black/[0.04] dark:bg-rice-white/[0.06]
                  text-ink-gray/80 dark:text-rice-white-dim/80"
              >
                <FiTag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>

          {/* 分类 */}
          <span className="text-xs text-ink-gray/70 dark:text-rice-white-dim/70 tracking-wider uppercase mb-2 block">
            {post.categories.join(" / ")}
          </span>

          {/* 标题 */}
          <h2 className="font-song text-xl sm:text-2xl font-bold text-ink-black dark:text-rice-white mb-3
            group-hover:text-ink-gray dark:group-hover:text-rice-white-dim transition-colors duration-300">
            {post.title}
          </h2>

          {/* 摘要 */}
          <p className="text-ink-gray/80 dark:text-rice-white-dim/80 text-sm sm:text-base mb-6 line-clamp-2">
            {post.excerpt}
          </p>

          {/* 元信息 */}
          <div className="flex items-center gap-4 text-sm text-ink-gray/70 dark:text-rice-white-dim/70">
            <span className="flex items-center gap-1.5">
              <FiCalendar className="w-4 h-4" />
              {dateLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <FiClock className="w-4 h-4" />
              {post.readingTime} 分钟阅读
            </span>
          </div>

          {/* 阅读更多箭头 */}
          <div
            className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8
              w-10 h-10 rounded-full bg-ink-black/[0.05] dark:bg-rice-white/[0.08]
              flex items-center justify-center
              group-hover:bg-ink-black dark:group-hover:bg-rice-white
              transition-all duration-500"
            style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
          >
            <FiArrowRight className="w-4 h-4 text-ink-gray/60 dark:text-rice-white-dim/60
              group-hover:text-paper-bg dark:group-hover:text-ink-deep
              transition-colors duration-300 group-hover:translate-x-0.5" />
          </div>
        </div>
        </BorderGlow>
      </Link>
    </motion.article>
  );
}
