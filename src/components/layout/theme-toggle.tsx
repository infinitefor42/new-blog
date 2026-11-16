"use client";

import { useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

/** View Transitions API 的最小类型（TS lib 尚未内置） */
interface ViewTransition {
  ready: Promise<void>;
  finished: Promise<void>;
}
type StartViewTransition = (callback: () => void) => ViewTransition;

/** 圆形扩散时长，对齐参考方案「约 500 毫秒」 */
const REVEAL_DURATION = 500;
const REVEAL_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

/**
 * BB-8 主题切换开关（改编自 Uiverse.io by Galahhad）
 * checkbox 选中 = 暗黑模式；通过 next-themes 驱动明暗切换。
 *
 * 切换用 View Transitions 圆形扩散：以开关为圆心，新主题快照层
 * 从 0 扩散铺满全屏。新旧画面同时存在，图标随新快照一同呈现，
 * 不会被任何遮罩盖住（此前用全屏深色遮罩会压暗导航栏图标）。
 * 降级：不支持 View Transitions / 减少动态偏好时瞬时切换。
 */
export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const labelRef = useRef<HTMLLabelElement>(null);
  const busyRef = useRef(false);
  // 用 useSyncExternalStore 区分服务端/客户端渲染，避免 mounted 反模式
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  const handleChange = (next: "dark" | "light") => {
    const root = document.documentElement;
    const startViewTransition = (
      document as Document & { startViewTransition?: StartViewTransition }
    ).startViewTransition?.bind(document);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const applyTheme = () => {
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      setTheme(next);
    };

    // 降级路径：不支持 View Transitions / 减少动态偏好 / 上一次动画进行中
    if (!startViewTransition || reduced || busyRef.current) {
      applyTheme();
      return;
    }
    busyRef.current = true;

    // 圆心取开关中心，半径覆盖到视口最远角
    const rect = labelRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = startViewTransition(applyTheme);

    transition.ready
      .then(() => {
        // 只作用于新主题快照层：圆形从开关扩散铺满，旧画面在其下
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: REVEAL_DURATION,
            easing: REVEAL_EASING,
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // 过渡被跳过（如快速连续切换）：主题已应用，无需处理
      });

    transition.finished
      .catch(() => {})
      .finally(() => {
        busyRef.current = false;
      });
  };

  return (
    <label ref={labelRef} className="bb8-toggle">
      <input
        className="bb8-toggle__checkbox"
        type="checkbox"
        checked={isDark}
        onChange={(e) => handleChange(e.target.checked ? "dark" : "light")}
        aria-label="切换主题"
      />
      <div className="bb8-toggle__container">
        <div className="bb8-toggle__scenery">
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="bb8-toggle__star"></div>
          <div className="tatto-1"></div>
          <div className="tatto-2"></div>
          <div className="gomrassen"></div>
          <div className="hermes"></div>
          <div className="chenini"></div>
          <div className="bb8-toggle__cloud"></div>
          <div className="bb8-toggle__cloud"></div>
          <div className="bb8-toggle__cloud"></div>
        </div>
        <div className="bb8">
          <div className="bb8__head-container">
            <div className="bb8__antenna"></div>
            <div className="bb8__antenna"></div>
            <div className="bb8__head"></div>
          </div>
          <div className="bb8__body"></div>
        </div>
        <div className="artificial__hidden">
          <div className="bb8__shadow"></div>
        </div>
      </div>
    </label>
  );
}
