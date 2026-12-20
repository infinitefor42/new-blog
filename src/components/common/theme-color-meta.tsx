"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

const THEME_COLOR = {
  light: "#F5EDE0",
  dark: "#121212",
} as const;

/**
 * 让浏览器 UI 颜色（地址栏/状态栏）跟随站点主题，而不是系统 prefers-color-scheme。
 *
 * viewport 导出的 theme-color 只能按系统媒体查询声明，
 * 而本站主题由 html.dark 类驱动——用户在浅色系统下手动切深色时两者会不一致，
 * 所以这里在客户端把已有的 theme-color meta 去掉 media 并改写为实际主题色。
 */
export function ThemeColorMeta() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color =
      resolvedTheme === "dark" ? THEME_COLOR.dark : THEME_COLOR.light;
    const metas = document.querySelectorAll('meta[name="theme-color"]');

    if (metas.length === 0) {
      const meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      meta.setAttribute("content", color);
      document.head.appendChild(meta);
      return;
    }

    metas.forEach((meta) => {
      meta.removeAttribute("media");
      meta.setAttribute("content", color);
    });
  }, [resolvedTheme]);

  return null;
}
