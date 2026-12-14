"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiTag } from "react-icons/fi";
import { appleEasing } from "@/lib/animations";
import { siteConfig } from "@/config/site";

interface TagCloudProps {
  tags: string[];
  counts: Record<string, number>;
}

/** 5 档字号：按文章数对数缩放到 text-sm → text-3xl */
const SIZE_TIERS = [
  "text-sm",
  "text-base",
  "text-lg",
  "text-2xl",
  "text-3xl",
] as const;

function sizeTier(count: number, maxCount: number): string {
  if (maxCount <= 1) return SIZE_TIERS[2];
  const t = Math.log(count) / Math.log(maxCount);
  return SIZE_TIERS[Math.min(SIZE_TIERS.length - 1, Math.round(t * (SIZE_TIERS.length - 1)))];
}

/**
 * 由标签名生成稳定的伪随机序列（0~1）。
 * 使用确定性哈希而非 Math.random()，保证 SSG 静态导出与客户端 hydration 结果一致。
 */
function seededValues(seed: string, n: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  }
  const values: number[] = [];
  for (let i = 0; i < n; i++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    h ^= h >>> 15;
    values.push(((h >>> 0) % 10000) / 10000);
  }
  return values;
}

/** 确定性乱序：同一标签集合在任何环境下得到相同的"随机"排布 */
function seededShuffle(tags: string[]): string[] {
  return [...tags].sort((a, b) => seededValues(a, 1)[0] - seededValues(b, 1)[0]);
}

/** 标签云：随机排布 + 高低错落 + 悬浮萦绕 */
export function TagCloud({ tags, counts }: TagCloudProps) {
  const maxCount = Math.max(...tags.map((t) => counts[t] ?? 0), 1);
  const shuffled = seededShuffle(tags);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
      }}
      className="max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-6 py-6"
    >
      {shuffled.map((tag) => {
        const count = counts[tag] ?? 0;
        // 命中专题配置的标签直接进专题页（分组视图），其余走扁平的标签列表
        const subjectSlug = siteConfig.subjects.find((item) => item.tag === tag)?.slug;
        const href = subjectSlug ? `/blog/subjects/${subjectSlug}` : `/blog/tags/${tag}`;
        // r0: 垂直错落偏移  r1: 悬浮周期  r2: 悬浮相位  r3: 悬浮幅度
        const [r0, r1, r2, r3] = seededValues(tag, 4);
        const offsetY = Math.round(r0 * 28 - 14); // -14px ~ +14px
        const duration = (3.5 + r1 * 2.5).toFixed(2); // 3.5s ~ 6s
        const delay = (-r2 * 6).toFixed(2); // 负延迟让各标签相位错开
        const amp = (3 + r3 * 4).toFixed(1); // 3px ~ 7px

        return (
          <motion.span
            key={tag}
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: appleEasing } },
            }}
            style={{ marginTop: `${offsetY}px` }}
          >
            <Link
              href={href}
              className={`tag-cloud-item glass-card inline-flex items-baseline gap-2 rounded-full px-4 py-2
                font-song font-semibold text-ink-black dark:text-rice-white
                transition-colors duration-300 hover:shadow-lg hover:text-brand dark:hover:text-brand
                ${sizeTier(count, maxCount)}`}
              style={{
                animation: `tag-float ${duration}s ease-in-out ${delay}s infinite`,
                ["--float-amp" as string]: `${amp}px`,
              }}
            >
              <FiTag className="w-[0.7em] h-[0.7em] self-center text-ink-gray/60 dark:text-rice-white-dim/60" />
              {tag}
              <span className="text-[0.6em] font-normal text-ink-gray/50 dark:text-rice-white-dim/50">
                {count}
              </span>
            </Link>
          </motion.span>
        );
      })}
    </motion.div>
  );
}
