"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { IoColorPaletteOutline } from "react-icons/io5";
import { appleEasing } from "@/lib/animations";

/**
 * 主题色切换器（五色体系：墨/朱砂/青瓷/黛蓝/绛红）
 * - 触发器：调色盘图标
 * - 展开面板走 Avatar Stack 交互：色点以 40ms 间隔从重叠位
 *   依次向右散开成一排，下方淡入色名；关闭时从右往左依次收回
 * - 「墨」为默认档：移除 data-accent，走 :root/.dark 基础变量
 * - 选择写入 localStorage，ThemeScript 在首屏前恢复，无闪烁
 */
const ACCENTS = [
  { id: "ink", label: "墨", swatch: "#19130f" },
  { id: "zhusha", label: "朱砂", swatch: "#f0562f" },
  { id: "qingci", label: "青瓷", swatch: "#5f7a68" },
  { id: "dai", label: "黛蓝", swatch: "#4a6478" },
  { id: "jiang", label: "绛红", swatch: "#a04a4a" },
] as const;

type AccentId = (typeof ACCENTS)[number]["id"];

const SIZE = 24; // 色点直径
const PITCH = 16; // 初始重叠态圆心距 = 直径的 2/3（压住前一个的三分之一）
const GAP = 10; // 展开态色点间距
const COL_W = 44; // 展开态列宽（容纳下方色名）
const STAGGER = 0.04; // 依次散开/收回的间隔：40 毫秒

/** 订阅 <html data-accent> 变化：ThemeScript 首屏恢复 + 本组件 apply 写入，均会触发 */
function subscribeAccent(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-accent"],
  });
  return () => observer.disconnect();
}

function getAccentSnapshot(): AccentId {
  const v = document.documentElement.getAttribute("data-accent");
  return ACCENTS.some((a) => a.id === v) ? (v as AccentId) : "ink";
}

/** 折叠↔展开共享的位移动画：散开从左往右 40ms 交错，收回从右往左 */
const dotVariants: Variants = {
  open: (i: number) => ({
    width: COL_W,
    opacity: 1,
    marginLeft: i === 0 ? 0 : GAP,
    transition: { delay: i * STAGGER, duration: 0.3, ease: appleEasing },
  }),
  closed: (i: number) => ({
    width: SIZE,
    opacity: 1,
    marginLeft: i === 0 ? 0 : PITCH - SIZE,
    transition: {
      delay: (ACCENTS.length - 1 - i) * STAGGER,
      duration: 0.25,
      ease: appleEasing,
    },
  }),
};

/** 色名：散开后淡入，收回时同步淡出 */
const nameVariants: Variants = {
  open: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * STAGGER + 0.15, duration: 0.2 },
  }),
  closed: (i: number) => ({
    opacity: 0,
    y: -3,
    transition: {
      delay: (ACCENTS.length - 1 - i) * STAGGER,
      duration: 0.12,
    },
  }),
};

export function AccentSwitcher() {
  const [open, setOpen] = useState(false);
  // useSyncExternalStore：服务端快照恒为「墨」，避免 hydration 不一致；
  // 水合后自动对账到 ThemeScript 已恢复的 data-accent
  const accent = useSyncExternalStore(
    subscribeAccent,
    getAccentSnapshot,
    () => "ink" as AccentId
  );
  const ref = useRef<HTMLDivElement>(null);
  const total = ACCENTS.length;

  // 点击外部 / Esc 关闭
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const apply = (id: AccentId) => {
    if (id === "ink") {
      document.documentElement.removeAttribute("data-accent");
      localStorage.removeItem("accent");
    } else {
      document.documentElement.setAttribute("data-accent", id);
      localStorage.setItem("accent", id);
    }
  };

  return (
    <div ref={ref} className="relative">
      {/* 触发器：调色盘图标 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="切换主题色"
        className="flex w-10 h-10 items-center justify-center rounded-xl
          hover:bg-ink-black/5 dark:hover:bg-rice-white/10
          transition-colors duration-200"
      >
        <IoColorPaletteOutline className="w-5 h-5" />
      </button>

      {/* 展开态：色点从重叠位散开成一排（40ms 交错），下方淡入色名；
          关闭时从右往左依次收回，收回完成后面板再淡出 */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="主题色"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { delay: (total - 1) * STAGGER + 0.2, duration: 0.15 },
            }}
            transition={{ duration: 0.12 }}
            className="absolute right-[-5.5rem] top-full z-50 mt-2 max-w-[calc(100vw-1.5rem)]
              glass-card p-3 shadow-xl md:right-0"
          >
            <div className="flex items-start">
              {ACCENTS.map((a, i) => (
                <motion.div
                  key={a.id}
                  custom={i}
                  initial="closed"
                  animate="open"
                  exit="closed"
                  variants={dotVariants}
                  className="flex shrink-0 flex-col items-center"
                >
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={accent === a.id}
                    aria-label={`主题色：${a.label}`}
                    title={a.label}
                    onClick={() => {
                      apply(a.id);
                      setOpen(false);
                    }}
                    className={`block rounded-full ring-1 ring-black/10 dark:ring-rice-white/20
                      transition-transform duration-200 hover:scale-110
                      ${
                        accent === a.id
                          ? "outline-2 outline-offset-2 outline-ink-gray/60 dark:outline-rice-white/60"
                          : ""
                      }`}
                    style={{
                      width: SIZE,
                      height: SIZE,
                      backgroundColor: a.swatch,
                    }}
                  />
                  <motion.span
                    custom={i}
                    variants={nameVariants}
                    className="mt-1.5 w-full truncate text-center text-[10px] leading-tight
                      text-ink-gray dark:text-rice-white-dim"
                  >
                    {a.label}
                  </motion.span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
