<div align="center">

# INFINITE

**一个主打「中式文雅 · 纸质感极简」美学的现代个人博客系统与技术实验室**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

[🌐 在线预览](https://caobowen.top) · [📦 源码仓库](https://github.com/infinitefor42/new-blog) · [📡 RSS](https://caobowen.top/rss.xml)

**🌐 简体中文（默认） | [English](README.en.md)**

</div>

---

## 📖 项目简介

INFINITE 是一个以 **宣纸暖米色** `#F5EDE0` 为底色、融合 **宋体字型** 与 **玻璃拟态（Glassmorphism）** 组件的个人技术博客。

---

## 🛠 技术栈

| 层级 | 技术 | 说明 |
|:---|:---|:---|
| **框架** | Next.js 16 (App Router) | 静态导出（SSG），GitHub Pages 托管 |
| **语言** | TypeScript 5 | 全站类型安全 |
| **样式** | Tailwind CSS 4 | 原子化 CSS + `@theme inline` 主题变量 |
| **动画** | Framer Motion | 页面转场与交互动效 |
| **3D** | Three.js + React Three Fiber | 记忆树粒子场景 |
| **Markdown** | react-markdown + remark-gfm + KaTeX | GFM 表格与数学公式 |
| **评论** | GitHub Giscus | 基于 GitHub Discussions，明暗主题联动 |
| **后端** | Supabase | 留言墙与访问统计（RLS + 限流触发器） |

---

## 📁 目录结构

```
my-new-blog/
├── .github/workflows/deploy.yml
├── public/
├── src/
│   ├── app/          # 路由：首页 / 博客 / 留言墙 / 记忆树
│   ├── components/   # 布局、博客、落地页与通用组件
│   ├── config/       # site.ts、photos.ts
│   ├── lib/          # posts、supabase、analytics 等
│   └── posts/        # Markdown 文章
├── supabase/page_views.sql
├── next.config.ts
└── package.json
```

---

## ✨ 核心特性

### 🎨 视觉与主题

- 宣纸暖米底 `#F5EDE0` + SVG 噪声纹理，宋体标题贯穿全站，三层玻璃拟态卡片
- 暗色档 `#121212` 墨黑 + `#f5f0e8` 米白；明暗切换以 BB-8 开关为圆心圆形扩散，不支持 View Transitions 或偏好减少动效时降级为瞬时切换
- 五色主题色（墨 / 朱砂 / 青瓷 / 黛蓝 / 绛红）驱动标题、悬停态与卡片描边，双档色值满足 WCAG AA；配色持久化，首屏无闪烁

### 📝 Markdown 排版

- 支持 KaTeX 公式、GFM 表格与任务列表，单行 `$$公式$$` 自动规范为块级
- 代码块带文件名顶栏与一键复制，PrismLight 按需加载语言包
- 目录锚点 + 阅读进度条 + 回到顶部，标题 ID 自动去重

### 🔍 检索、标签与归档

- 构建期生成静态搜索索引，客户端一次拉取即可检索标题 / 摘要 / 正文，无需后端
- 标签云按文章数对数分级，确定性乱序保证静态导出与 hydration 一致
- 分类按预设顺序聚合，归档按年份分组，另提供 RSS 订阅源

### 💬 互动与数据

- 留言墙支持匿名便签、配色与图案自选、草稿自动保存；点赞经 RPC 原子递增，并发不丢数
- 双层反垃圾：客户端敏感词 / 限流 / 蜜罐 + 数据库触发器限流；anon 角色仅能读取与新增
- 自建 PV / UV 统计（替代不蒜子），本地开发自动屏蔽；anon 只写不读，查询走 `security definer` RPC
- 页脚展示全站访问量，路由切换自动上报；Giscus 评论随明暗主题实时同步

### ⚡ 工程品质

- Service Worker 分层缓存：`/_next/` 资源 Cache First，其余 Network First，离线回退预缓存首页
- 首页非首屏区块懒加载；PWA 清单与图标支持添加到主屏幕
- 移动端抽屉支持 Esc 关闭、背景滚动锁与焦点归还，交互元素具备完整 ARIA 语义
- `MotionConfig reducedMotion="user"` 统一降级动画，悬停交互仅在支持悬停的设备启用

### 🌳 实验性内容

- Three.js 记忆树：约 17.4 万粒子星海，按设备性能三档调整粒子数量
- 内置 CC0 原创环境音乐（按需加载）与相册分组展示
- 游戏实验室：HTML5 Canvas 贪吃蛇，支持键盘与移动端触控

---

## 📄 License

- **代码**：以 [MIT License](LICENSE) 开源，可自由使用、修改与分发
- **文章内容**（`src/posts/` 下的博客文章）：采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 知识共享许可协议——转载请注明作者 **INFINITE（caobowen.top）** 与原文链接，不得用于商业用途，二次创作须以相同协议共享

<div align="center">

**Built with ❤️ by INFINITE**

*以热爱为引，期待与你同行。*

</div>
