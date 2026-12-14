import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import type { PostPreview } from "@/lib/posts";

/**
 * 专题页里的系列目录：一行一篇，序号 + 标题 + 日期。
 * 用紧凑的行列表而不是大卡片——系列会长到十几篇，卡片会撑得很难看。
 */
export function SeriesList({
  posts,
  className = "",
}: {
  posts: PostPreview[];
  className?: string;
}) {
  return (
    <ul className={`divide-y divide-warm-gray/30 dark:divide-warm-gray-dark/30 ${className}`}>
      {posts.map((post, index) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group flex items-center gap-3 py-4 sm:gap-4"
          >
            <span className="w-6 shrink-0 font-mono text-xs text-ink-gray/40 dark:text-rice-white-dim/35">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span
              className="flex-1 font-song text-base font-semibold leading-relaxed
                text-ink-black transition-colors duration-300
                group-hover:text-brand dark:text-rice-white dark:group-hover:text-brand"
            >
              {post.title}
            </span>
            <span className="hidden shrink-0 text-xs text-ink-gray/40 dark:text-rice-white-dim/35 sm:block">
              {post.date} · {post.readingTime} 分钟
            </span>
            <FiArrowUpRight
              className="h-4 w-4 shrink-0 text-ink-gray/25 transition-all duration-300
                group-hover:-translate-y-0.5 group-hover:translate-x-0.5
                group-hover:text-ink-black dark:text-rice-white-dim/25 dark:group-hover:text-rice-white"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
