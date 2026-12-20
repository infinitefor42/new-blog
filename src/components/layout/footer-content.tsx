"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { FiHeart, FiRss } from "react-icons/fi";
import { SiteVisitStats } from "@/components/common/visit-stats";

interface FooterContentProps {
  /** 构建期算好的年份，避免客户端 getFullYear 跨年瞬间水合不一致 */
  year: number;
}

export function FooterContent({ year }: FooterContentProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <footer className="relative py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          <div className="text-center text-sm text-ink-gray/70 dark:text-rice-white-dim/70">
            <p className="mb-2">
              © {year}{" "}
              <FiHeart className="w-3.5 h-3.5 text-red-500 inline-block align-middle mx-0.5 animate-pulse" />{" "}
              Bowen Cao
            </p>
            <p className="text-xs text-ink-gray/60 dark:text-rice-white-dim/60">
              使用 Next.js 构建
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-3 text-xs text-ink-gray/60 dark:text-rice-white-dim/60">
              <SiteVisitStats />
              <a
                href="/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                title="RSS 订阅"
                className="inline-flex items-center gap-1 hover:text-accent transition-colors duration-200"
              >
                <FiRss className="w-3.5 h-3.5" aria-hidden="true" />
                RSS 订阅
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
