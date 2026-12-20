"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { ListMorphIcon } from "@/components/common/morph-icon";
import { createHeadingIdGenerator } from "@/lib/slugify";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

/** 从 Markdown 原文提取 h2/h3 标题，生成与 ReactMarkdown 渲染一致的 slug ID（重名按出现顺序追加 -1/-2…） */
function extractHeadings(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const headingId = createHeadingIdGenerator();
  const lines = markdown.split("\n");
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      // 与正文 extractText 对齐：图片整体移除，链接保留文字，再剥离强调/代码符号
      const text = match[2]
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[*`_[\]()!]/g, "")
        .trim();
      const id = headingId(text);
      items.push({ id, text, level });
    }
  }
  return items;
}

export function TableOfContents({ markdown }: { markdown: string }) {
  const headings = useMemo(() => extractHeadings(markdown), [markdown]);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // 追踪当前阅读到的标题：取「已越过顶部阈值线的最后一个标题」。
  // 不再用 IntersectionObserver——它在多个标题同时可见时会取最后进入的那个，
  // 向上滚动时高亮会停在错误项上。
  useEffect(() => {
    if (headings.length === 0) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      // 阈值与 .prose 标题的 scroll-margin-top（6rem）对齐，避免标题被固定导航遮住时高亮滞后
      const threshold = 96;
      let current = headings[0].id;

      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - threshold <= 0) {
          current = h.id;
        } else {
          break;
        }
      }

      // 滚到底部时高亮最后一项（末尾几个标题可能永远达不到阈值线）
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = headings[headings.length - 1].id;

      setActiveId(current);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  // 抽屉打开：Esc 关闭 + 背景滚动锁 + 焦点移入抽屉；关闭后焦点归还触发按钮
  useEffect(() => {
    if (!mobileOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    drawerRef.current?.querySelector<HTMLElement>("button")?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [mobileOpen]);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setMobileOpen(false);
    }
  }, []);

  if (headings.length === 0) return null;

  return (
    <>
      {/* 桌面端：右侧固定目录（≥1360px 才展示，避免与 max-w-3xl 正文相贴） */}
      <nav className="hidden min-[1360px]:block fixed right-8 top-28 w-56 max-h-[calc(100vh-10rem)] overflow-y-auto z-50">
        <div className="text-xs font-medium text-ink-gray/60 dark:text-rice-white-dim/60 mb-3 tracking-wider uppercase sticky top-0 bg-paper-bg/80 dark:bg-ink-deep/80 backdrop-blur-sm py-1">
          目录
        </div>
        <ul className="space-y-1">
          {headings.map((h, i) => (
            // h2 分组上方留出更大间距（组间松于组内）
            <li key={h.id} className={h.level === 2 && i > 0 ? "pt-2" : undefined}>
              <button
                onClick={() => scrollTo(h.id)}
                title={h.text}
                className={`block w-full text-left text-sm py-2 border-l-2 truncate transition-all duration-200
                  ${h.level === 3 ? "pl-6" : "pl-3"}
                  ${activeId === h.id
                    ? "border-ink-black dark:border-rice-white text-ink-black dark:text-rice-white font-medium"
                    : "border-transparent text-ink-gray/70 dark:text-rice-white-dim/70 hover:text-ink-gray dark:hover:text-rice-white-dim hover:border-warm-gray dark:hover:border-warm-gray-dark"
                  }`}
              >
                {h.text}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* 移动端：浮动按钮 + 右侧滑入抽屉 */}
      <div className="min-[1360px]:hidden">
        <button
          ref={triggerRef}
          onClick={() => setMobileOpen(!mobileOpen)}
          className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full flex items-center justify-center
            bg-paper-bg/90 dark:bg-ink-deep/90 backdrop-blur-md
            border border-warm-gray/30 dark:border-warm-gray-dark/30
            shadow-lg text-ink-gray dark:text-rice-white-dim
            hover:text-ink-black dark:hover:text-rice-white transition-colors"
          aria-label="目录"
        >
          <ListMorphIcon open={mobileOpen} className="w-5 h-5" />
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* 遮罩：点击关闭 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-sm"
              />
              {/* 抽屉：从右侧滑入 */}
              <motion.nav
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-label="文章目录"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
                className="fixed inset-y-0 right-0 z-[70] w-[85%] max-w-[320px]
                  bg-paper-bg dark:bg-ink-deep shadow-2xl flex flex-col"
              >
                <div className="px-6 pt-8 pb-5 text-xs font-medium text-ink-gray/60 dark:text-rice-white-dim/60 tracking-widest">
                  目录
                </div>
                <ul className="flex-1 overflow-y-auto px-6 space-y-3 pb-6">
                  {headings.map((h, i) => (
                    <li
                      key={h.id}
                      className={`${h.level === 3 ? "ml-4" : ""} ${h.level === 2 && i > 0 ? "pt-2" : ""}`.trim()}
                    >
                      <button
                        onClick={() => scrollTo(h.id)}
                        className={`w-full flex items-center justify-between gap-3 rounded-full px-5 py-3 text-left transition-all duration-200
                          ${activeId === h.id
                            ? "bg-paper-bg-light dark:bg-rice-white/10 border border-ink-black dark:border-rice-white text-ink-black dark:text-rice-white font-medium"
                            : "bg-paper-bg-light/60 dark:bg-rice-white/5 border border-transparent text-ink-gray/80 dark:text-rice-white-dim/80 hover:bg-paper-bg-light dark:hover:bg-rice-white/10"
                          }`}
                      >
                        <span className={`truncate font-song ${h.level === 3 ? "text-xs" : "text-sm"}`}>
                          {h.text}
                        </span>
                        <span className="text-xs text-ink-gray/60 dark:text-rice-white-dim/60 tabular-nums shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {/* 底部关闭按钮 */}
                <div className="px-6 pb-8 flex justify-end">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="w-11 h-11 rounded-full border border-warm-gray/40 dark:border-warm-gray-dark/40
                      flex items-center justify-center text-ink-gray dark:text-rice-white-dim
                      hover:text-ink-black dark:hover:text-rice-white transition-colors"
                    aria-label="关闭目录"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
