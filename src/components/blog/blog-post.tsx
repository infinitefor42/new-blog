import Link from "next/link";
import { FiArrowLeft, FiCalendar, FiClock, FiExternalLink } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import type { Components } from "react-markdown";
import type { PostMeta } from "@/lib/posts";
import { GiscusComments } from "./giscus-comments";
import { ReadingProgress } from "./reading-progress";
import { TableOfContents } from "./table-of-contents";
import { PostShell } from "./post-shell";
import { BackToTop } from "@/components/common/back-to-top";
import { Children, isValidElement } from "react";
import { createHeadingIdGenerator } from "@/lib/slugify";
import { CodeBlock } from "@/components/common/code-block";
import { formatDate } from "@/lib/format";

interface BlogPostProps {
  post: PostMeta;
}

/** 从 React 子元素中提取纯文本（用于生成标题 ID） */
function extractText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(extractText).join("");
  if (children && typeof children === "object" && "props" in children) {
    const el = children as { props: { children?: React.ReactNode } };
    return extractText(el.props.children);
  }
  return "";
}

/** 判断是否为外部链接 */
function isExternal(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

/**
 * 判断段落内容是否只由一张图片构成。
 * react-markdown 会把 ![alt](src) 解析为 <p><img/></p>，其中 img 对应
 * components 里的 img 渲染器（返回 <figure>）。若此时仍输出 <p>，就会产生
 * <p><figure> 的非法嵌套导致 hydration 错误。
 * 因此这里比较的是「渲染前」的子元素类型（img 函数引用 / 原生 "img" 字符串），
 * 而非渲染后的 "figure"。
 */
function isFigureOnly(children: React.ReactNode): boolean {
  const arr = Children.toArray(children).filter(
    (c) => !(typeof c === "string" && c.trim() === "")
  );
  if (arr.length !== 1 || !isValidElement(arr[0])) return false;
  const t = arr[0].type as unknown;
  // react-markdown 里 image 节点会被映射到 components.img（箭头函数，
  // 其 name 会被推断为 "img"）；在未自定义 img 时则是原生字符串 "img"。
  return t === "img" || (typeof t === "function" && t.name === "img");
}

/** 自定义 Markdown 渲染组件（工厂模式：每篇文章独立的标题 ID 生成器，保证重名标题锚点唯一且与 TOC 一致） */
function createMarkdownComponents(): Components {
  const headingId = createHeadingIdGenerator();

  const components: Components = {
  code({ className, children, node: _node, ...props }) {
    const isInline = !className;
    if (isInline) {
      return (
        <code {...props}>
          {children}
        </code>
      );
    }
    const match = /language-(\w+)/.exec(className || "");
    const language = match ? match[1] : "";
    const codeString = String(children).replace(/\n$/, "");
    return (
      <CodeBlock
        code={codeString}
        language={language || "text"}
      />
    );
  },
  img({ src, alt, node: _node, ...props }) {
    return (
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt || ""}
          loading="lazy"
          decoding="async"
          {...props}
        />
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
    );
  },
  p({ children, node: _node, ...props }) {
    // 图片段落：react-markdown 会把 ![alt](src) 包进 <p>，
    // 若直接输出 <p><figure> 会触发非法嵌套导致 hydration 错误，
    // 这里改为直接渲染 figure。
    if (isFigureOnly(children)) {
      return <>{children}</>;
    }
    return <p {...props}>{children}</p>;
  },
  a: ({ href, children, node: _node, ...props }) => {
    const url = href || "";

    if (url === "/memory-tree") {
      return (
        <span className="flex justify-center my-6">
          <Link
            href={url}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full
              bg-ink-black/5 dark:bg-rice-white/10
              border border-warm-gray dark:border-warm-gray-dark
              text-ink-black dark:text-rice-white font-medium text-sm
              hover:bg-ink-black/10 dark:hover:bg-rice-white/15
              hover:shadow-lg transition-all duration-300 no-underline"
          >
            {children}
          </Link>
        </span>
      );
    }

    if (isExternal(url)) {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-ink-black dark:text-rice-white
            underline underline-offset-2 decoration-warm-gray dark:decoration-warm-gray-dark
            hover:decoration-ink-black dark:hover:decoration-rice-white transition-colors"
          {...props}
        >
          {children}
          <FiExternalLink className="w-3 h-3 inline" />
        </a>
      );
    }

    // 站内锚点（#xxx）保持原生跳转；其余站内链接用 Link 走客户端导航
    if (url.startsWith("#")) {
      return (
        <a
          href={url}
          className="text-ink-black dark:text-rice-white
            underline underline-offset-2 decoration-warm-gray dark:decoration-warm-gray-dark
            hover:decoration-ink-black dark:hover:decoration-rice-white transition-colors"
          {...props}
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={url}
        className="text-ink-black dark:text-rice-white
          underline underline-offset-2 decoration-warm-gray dark:decoration-warm-gray-dark
          hover:decoration-ink-black dark:hover:decoration-rice-white transition-colors"
      >
        {children}
      </Link>
    );
  },
  // 互动 iframe 的高度由子页面脚本在加载后自适应改写，
  // 与 SSR 输出的初始 height 不同属预期行为，需抑制 hydration 属性告警
  iframe({ node: _node, ...props }) {
    return <iframe suppressHydrationWarning {...props} />;
  },
  table({ children, node: _node, ...props }) {
    return (
      <div className="table-wrapper">
        <table {...props}>{children}</table>
      </div>
    );
  },
  h2({ children, node: _node, ...props }) {
    const text = extractText(children);
    return <h2 id={headingId(text)} {...props}>{children}</h2>;
  },
  h3({ children, node: _node, ...props }) {
    const text = extractText(children);
    return <h3 id={headingId(text)} {...props}>{children}</h3>;
  },
  };

  return components;
}

/**
 * 文章详情（服务端组件）。
 *
 * 正文 Markdown 在构建期就渲染成 HTML 写进静态产物，
 * 客户端只需水合目录/进度条/评论/返回顶部这些交互组件，
 * 不再把 react-markdown + remark/rehype + KaTeX 解析链路打进文章页 chunk。
 * 入场动画交给 PostShell（客户端组件），正文作为 children 传入。
 */
export function BlogPost({ post }: BlogPostProps) {
  // 每篇文章一份渲染组件（内含独立的标题 ID 生成器，保证重名标题锚点唯一）
  const components = createMarkdownComponents();

  return (
    <article className="max-w-3xl mx-auto">
      <ReadingProgress />
      <TableOfContents markdown={post.content} />
      <BackToTop />
      <PostShell>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-ink-gray dark:text-rice-white-dim
            hover:text-ink-black dark:hover:text-rice-white transition-colors mb-8"
        >
          <FiArrowLeft className="w-4 h-4" />
          返回文章列表
        </Link>

        <header className="mb-8">
          <h1 className="font-song text-4xl md:text-5xl font-bold mb-4 text-ink-black dark:text-rice-white">
            {post.title}
          </h1>
          <div className="flex items-center gap-4 text-ink-gray dark:text-rice-white-dim">
            <span className="flex items-center gap-1.5">
              <FiCalendar className="w-4 h-4" />
              {formatDate(post.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <FiClock className="w-4 h-4" />
              {post.readingTime} 分钟阅读
            </span>
          </div>
        </header>

        <div className="glass-card p-8 sm:p-12">
          <div className="prose">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, rehypeKatex]}
              components={components}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </div>

        <GiscusComments />
      </PostShell>
    </article>
  );
}
