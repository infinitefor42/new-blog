import { FooterContent } from "./footer-content";

/**
 * 页脚（服务端组件）。
 *
 * 年份在构建期算好传给客户端内容组件，
 * 动画与访问统计仍由 FooterContent 在客户端完成。
 */
export function Footer() {
  return <FooterContent year={new Date().getFullYear()} />;
}
