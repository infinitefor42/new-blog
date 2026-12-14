import type { IconType } from "react-icons";
import {
  SiFramer,
  SiGithub,
  SiHeroui,
  SiLucide,
  SiNextdotjs,
  SiPnpm,
  SiSupabase,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
} from "react-icons/si";

export interface NavChild {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

/** 首页「三个无限」主题标识，与 lib/posts.ts 的自动归类规则一一对应 */
export type ThemeSlug = "explore" | "create" | "possible";

/** 专题页里的一个系列：文章通过 frontmatter 的 `series` 字段归入 */
export interface SeriesConfig {
  /** 必须与文章 frontmatter 的 series 完全一致 */
  name: string;
  /** 可选的一句话说明（当前专题页不展示，留作备用） */
  desc?: string;
}

/**
 * 专题页：把同一科目下的多个系列归到一起。
 * 标签云里点「tag」对应的标签会直接进入本页，而不是扁平的标签列表。
 */
export interface SubjectConfig {
  slug: string;
  /** 归属标签：文章打上这个标签才算进入本专题 */
  tag: string;
  title: string;
  subtitle: string;
  /** 专题页顶部的一句话说明（可选）；留空则不显示该段 */
  desc?: string;
  series: SeriesConfig[];
}

export const navItems: NavItem[] = [
  { label: "首页", href: "/" },
  {
    label: "博客",
    href: "/blog",
    children: [
      { label: "分类", href: "/blog/categories" },
      { label: "标签", href: "/blog/tags" },
      { label: "归档", href: "/blog/archive" },
      { label: "搜索", href: "/blog/search" },
    ],
  },
  { label: "留言墙", href: "/guestbook" },
];

export const siteConfig = {
  name: "INFINITE",
  author: "Bowen Cao",
  description: "一个极简风格的个人博客",
  avatar: "/images/website-logo.png",
  lang: "zh-CN",

  title: {
    default: "INFINITE",
    template: "%s | INFINITE",
  },

  social: {
    github: "https://github.com/infinitefor42",
    email: "mailto:pcodeinfinite@qq.com",
  },

  nav: navItems,

  hero: {
    greeting: "你好，我是",
    subtitle: "大二学生 | 数据科学与大数据技术专业",
    bio: "这里沉淀知识笔记、数学推导、算法分析，也记录数据、代码与成长的细碎感悟。不求一步到位，只求日日精进。愿以热爱为引，期待与你同行。",
    quote: "We are not behind. We are just not there yet.",
    ctaLabel: "阅读博客",
  },

  skills: {
    title: "核心技能",
    subtitle: "构建博客的技术栈",
    cards: [
      { emoji: "💻", title: "编程基础", desc: "C 语言 / Python / 数据结构与算法" },
      { emoji: "🖥️", title: "系统与数据", desc: "Linux 操作系统 / MySQL 数据库" },
      { emoji: "🛠️", title: "工程工具", desc: "Git 版本控制 / 命令行 / MiMo Code" },
      { emoji: "🧮", title: "数学基础", desc: "高等数学 / 线性代数" },
    ],
    // 走马灯条目：本博客实际使用的技术栈与工具
    stack: [
      { name: "Next.js 16", icon: SiNextdotjs },
      { name: "TypeScript 5", icon: SiTypescript },
      { name: "Tailwind CSS 4", icon: SiTailwindcss },
      { name: "HeroUI", icon: SiHeroui },
      { name: "Framer Motion", icon: SiFramer },
      { name: "Three.js + React Three Fiber", icon: SiThreedotjs },
      { name: "Lucide React", icon: SiLucide },
      { name: "GitHub Giscus", icon: SiGithub },
      { name: "Supabase", icon: SiSupabase },
      { name: "pnpm", icon: SiPnpm },
    ] as { name: string; icon: IconType }[],
  },

  projects: {
    title: "项目作品",
    subtitle: "我参与开发的项目",
    cards: [
      {
        name: "INFINITE 博客",
        nameEn: "INFINITE Blog",
        description: "一个极简风格的个人博客系统，中式纸质感与苹果玻璃拟态的融合",
        tags: ["Next.js", "Tailwind CSS", "TypeScript"],
        emoji: "📝",
        links: [
          { label: "查看代码", icon: "github" as const, href: "https://github.com/infinitefor42/new-blog" },
        ],
      },
      {
        name: "经典贪吃蛇",
        nameEn: "Classic Snake",
        description: "基于 HTML5 Canvas 的复古贪吃蛇小游戏，怀旧像素风格",
        tags: ["HTML5", "JavaScript", "Canvas"],
        emoji: "🐍",
        links: [
          { label: "开始游戏", icon: "play" as const, href: "/games/Snake_Game/index.html" },
        ],
      },
    ],
  },

  // 首页三张主题卡：三个词是一条递进链路（探索打开边界 → 创造填充边界 → 可能延展边界）
  // href 前缀 /blog/themes/ 的会生成独立聚合页；创造直接指向本页项目作品区
  themes: {
    title: "一条路，三个方向",
    subtitle: "向外走，向内造，向未来开",
    items: [
      {
        slug: "explore",
        name: "无限探索",
        subtitle: "向外走，打破认知边界",
        href: "/blog/themes/explore",
        unit: "篇",
      },
      {
        slug: "create",
        name: "无限创造",
        subtitle: "向内造，把想象变成现实",
        href: "#projects",
        unit: "个项目",
      },
      {
        slug: "possible",
        name: "无限可能",
        subtitle: "向未来开，结果不被预设",
        href: "/blog/themes/possible",
        unit: "篇",
      },
    ] as {
      slug: ThemeSlug;
      name: string;
      subtitle: string;
      href: string;
      unit: string;
    }[],
  },

  // 专题页：一个科目下挂多个系列，系列靠文章 frontmatter 的 series 字段归入
  // 新增科目只需在这里加一条 + 给文章加 series，页面会自动生成
  subjects: [
    {
      slug: "advanced-math",
      tag: "高等数学",
      title: "高等数学",
      subtitle: "知识点与题目，各成一个系列",
      series: [
        { name: "高数锦囊" },
        { name: "高等数学试题集" },
      ],
    },
  ] as SubjectConfig[],

  giscus: {
    repo: "infinitefor42/new-blog",
    repoId: "R_kgDOStseQg",
    category: "General",
    categoryId: "DIC_kwDOStseQs4C-Ru4",
    mapping: "pathname",
    lang: "zh-CN",
    themes: { dark: "noborder_dark", light: "noborder_light" },
  },
};
