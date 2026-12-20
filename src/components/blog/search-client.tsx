"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiCalendar, FiClock, FiTag } from "react-icons/fi";
import type { PostSearchDoc } from "@/lib/posts";
import { formatDate } from "@/lib/format";

/** 索引加载状态：idle 未开始 / loading 拉取中 / ready 就绪 / error 失败（可重试） */
type IndexStatus = "idle" | "loading" | "ready" | "error";

interface ScoredDoc {
  doc: PostSearchDoc;
  score: number;
  snippet: string;
  titleHit: boolean;
  excerptHit: boolean;
}

/** 取命中位置前后的一段上下文，用于展示片段 */
function buildSnippet(text: string, needle: string, radius = 40): string {
  const index = text.toLowerCase().indexOf(needle);
  if (index === -1) return "";
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + needle.length + radius);
  return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
}

/** 把字符串按关键词拆成高亮片段 */
function highlight(text: string, needle: string) {
  if (!needle) return text;
  const lower = text.toLowerCase();
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let hit = lower.indexOf(needle);
  while (hit !== -1) {
    if (hit > cursor) parts.push(text.slice(cursor, hit));
    parts.push(
      <mark
        key={`${hit}-${cursor}`}
        className="bg-accent/25 text-ink-black dark:text-rice-white rounded px-0.5"
      >
        {text.slice(hit, hit + needle.length)}
      </mark>
    );
    cursor = hit + needle.length;
    hit = lower.indexOf(needle, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

export function SearchClient() {
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<PostSearchDoc[] | null>(null);
  const [status, setStatus] = useState<IndexStatus>("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  // 索引与关键词无关（拉的是整份索引），所以请求本身不需要随输入取消。
  // 之前把 status 放进 effect 依赖并在 setStatus("loading") 后清理 cancelled，
  // 会导致状态一变就重跑 effect、把上一次请求的回调作废，界面永久停在「加载中」。
  // 现在把加载动作抽成独立函数，effect 只负责决定「何时发起」。
  const loadIndex = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await fetch("/search-index.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: PostSearchDoc[] = await res.json();
      setDocs(data);
      setStatus("ready");
    } catch {
      // 不写入空数组，否则会被误判为「已加载完成」而无法重试
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (query.trim() && !docs && status === "idle") {
      loadIndex();
    }
  }, [query, docs, status, loadIndex]);

  useEffect(() => {
    // 触屏设备不自动聚焦：会直接弹出软键盘，把结果区顶到屏幕外
    if (window.matchMedia("(hover: hover)").matches) {
      inputRef.current?.focus();
    }
  }, []);

  const results = useMemo<ScoredDoc[]>(() => {
    const needle = query.trim().toLowerCase();
    if (!docs || !needle) return [];

    return docs
      .map((doc) => {
        const title = doc.title.toLowerCase();
        const excerpt = doc.excerpt.toLowerCase();
        const body = doc.text.toLowerCase();

        const titleHit = title.includes(needle);
        const excerptHit = excerpt.includes(needle);
        const bodyHit = body.includes(needle);

        const score =
          (titleHit ? 3 : 0) + (excerptHit ? 2 : 0) + (bodyHit ? 1 : 0);

        return {
          doc,
          score,
          snippet: bodyHit ? buildSnippet(doc.text, needle) : doc.excerpt,
          titleHit,
          excerptHit,
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [docs, query]);

  const trimmed = query.trim();

  return (
    <div className="max-w-3xl mx-auto">
      <div className="relative mb-8">
        <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-gray-dark dark:text-warm-gray" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入关键词搜索文章..."
          className="w-full pl-14 pr-5 py-4 rounded-3xl
            glass-card
            text-ink-black dark:text-rice-white
            placeholder:text-warm-gray-dark/60 dark:placeholder:text-warm-gray/60
            text-base outline-none
            focus:shadow-[0_0_0_3px_rgba(216,204,188,0.35)] dark:focus:shadow-[0_0_0_3px_rgba(184,168,152,0.25)]"
        />
      </div>

      {!trimmed && (
        <p className="text-center text-sm text-ink-gray/60 dark:text-rice-white-dim/60 py-12">
          输入关键词开始搜索，支持标题、摘要与正文全文
        </p>
      )}

      {trimmed && status === "loading" && (
        <p className="text-center text-sm text-ink-gray/60 dark:text-rice-white-dim/60 py-12">
          正在加载搜索索引…
        </p>
      )}

      {trimmed && status === "error" && (
        <div className="text-center py-12">
          <p className="text-sm text-ink-gray/60 dark:text-rice-white-dim/60 mb-4">
            搜索索引加载失败，请检查网络后重试
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-medium
              border border-warm-gray/40 dark:border-warm-gray-dark/40
              text-ink-black dark:text-rice-white
              hover:bg-ink-black/5 dark:hover:bg-rice-white/5
              transition-colors duration-200"
          >
            重试
          </button>
        </div>
      )}

      {trimmed && status === "ready" && (
        <p className="text-sm text-ink-gray/70 dark:text-rice-white-dim/70 mb-6">
          {results.length} 条结果
        </p>
      )}

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {results.map(({ doc, snippet, titleHit }) => (
            <motion.div
              key={doc.slug}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Link
                href={`/blog/${doc.slug}`}
                className="glass-card block p-5 sm:p-6 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex flex-wrap gap-2 mb-3">
                  {doc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs
                        bg-ink-black/[0.04] dark:bg-rice-white/[0.06]
                        text-ink-gray/80 dark:text-rice-white-dim/80"
                    >
                      <FiTag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>

                <h2 className="font-song text-lg sm:text-xl font-bold text-ink-black dark:text-rice-white mb-2">
                  {titleHit ? highlight(doc.title, trimmed) : doc.title}
                </h2>

                <p className="text-sm text-ink-gray/80 dark:text-rice-white-dim/80 line-clamp-2 mb-3">
                  {snippet ? highlight(snippet, trimmed) : doc.excerpt}
                </p>

                <div className="flex items-center gap-4 text-xs text-ink-gray/70 dark:text-rice-white-dim/70">
                  <span className="flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5" />
                    {formatDate(doc.date)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FiClock className="w-3.5 h-3.5" />
                    {doc.categories.join(" / ")}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {trimmed && status === "ready" && results.length === 0 && (
        <p className="text-center font-song text-xl text-ink-gray/50 dark:text-rice-white-dim/50 py-16">
          未找到匹配的文章
        </p>
      )}
    </div>
  );
}
