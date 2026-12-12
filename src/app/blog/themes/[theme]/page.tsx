import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { PageHeader } from "@/components/blog/page-header";
import { PostGrid } from "@/components/blog/post-grid";
import { siteConfig } from "@/config/site";
import { getPostsByTheme, type PostThemeSlug } from "@/lib/posts";

/** 只有由文章聚合的主题才有独立页（「创造」指向首页项目区块，不在此列） */
const themes = siteConfig.themes.items.filter((theme) =>
  theme.href.startsWith("/blog/themes/")
);

export function generateStaticParams() {
  return themes.map((theme) => ({ theme: theme.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ theme: string }>;
}) {
  const { theme } = await params;
  const current = themes.find((item) => item.slug === theme);
  return { title: current ? current.name : "主题" };
}

export default async function ThemePage({
  params,
}: {
  params: Promise<{ theme: string }>;
}) {
  const { theme } = await params;
  const current = themes.find((item) => item.slug === theme);
  if (!current) notFound();

  const posts = getPostsByTheme(current.slug as PostThemeSlug);

  return (
    <>
      <div className="max-w-3xl mx-auto mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-ink-gray dark:text-rice-white-dim
            hover:text-ink-black dark:hover:text-rice-white transition-colors text-sm"
        >
          <FiArrowLeft className="w-4 h-4" />
          返回首页
        </Link>
      </div>

      <PageHeader title={current.name} subtitle={current.subtitle} />

      <PostGrid posts={posts} emptyText="这个主题下还没有文章" />
    </>
  );
}
