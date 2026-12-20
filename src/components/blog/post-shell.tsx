"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * 文章页入场动画外壳（客户端组件）。
 *
 * 正文 Markdown 由服务端渲染后作为 children 传入，
 * 这样动画与内容渲染解耦：客户端只水合这个轻量外壳，
 * 不再携带 react-markdown / rehype / KaTeX 等解析链路。
 */
export function PostShell({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}
