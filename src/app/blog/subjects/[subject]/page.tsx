import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { siteConfig } from "@/config/site";
import { getPostsBySeries } from "@/lib/posts";
import { PageHeader } from "@/components/blog/page-header";
import { SeriesList } from "@/components/blog/series-list";

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

export function generateStaticParams() {
  return siteConfig.subjects.map((subject) => ({ subject: subject.slug }));
}

export async function generateMetadata({ params }: SubjectPageProps) {
  const { subject: slug } = await params;
  const subject = siteConfig.subjects.find((item) => item.slug === slug);
  return { title: subject ? subject.title : "专题" };
}

/**
 * 专题页：一个科目下挂多个系列（如高等数学 → 高数锦囊 / 高数试题集）。
 * 系列与篇数全部来自文章 frontmatter 的 series 字段，新文章落地即自动出现。
 */
export default async function SubjectPage({ params }: SubjectPageProps) {
  const { subject: slug } = await params;
  const subject = siteConfig.subjects.find((item) => item.slug === slug);

  if (!subject) notFound();

  return (
    <>
      <div className="mx-auto mb-6 max-w-3xl">
        <Link
          href="/blog/tags"
          className="inline-flex items-center gap-2 text-sm text-ink-gray transition-colors
            hover:text-ink-black dark:text-rice-white-dim dark:hover:text-rice-white"
        >
          <FiArrowLeft className="h-4 w-4" />
          返回标签
        </Link>
      </div>

      <PageHeader title={subject.title} subtitle={subject.subtitle} />

      <div className="mx-auto max-w-3xl space-y-14">
        {subject.series.map((series, index) => {
          const posts = getPostsBySeries(series.name);

          return (
            <section key={series.name}>
              <div className="flex items-baseline justify-between gap-4 border-b border-warm-gray/40 pb-3 dark:border-warm-gray-dark/40">
                <h2 className="font-song text-xl font-bold text-ink-black dark:text-rice-white">
                  <span className="mr-2 font-mono text-xs font-normal text-ink-gray/40 dark:text-rice-white-dim/35">
                    系列 {String(index + 1).padStart(2, "0")}
                  </span>
                  {series.name}
                </h2>
                <span className="shrink-0 font-mono text-xs text-ink-gray/40 dark:text-rice-white-dim/35">
                  {posts.length} 篇
                </span>
              </div>

              {posts.length > 0 ? (
                <SeriesList posts={posts} className="mt-3" />
              ) : (
                <p
                  className="mt-4 rounded-2xl border border-dashed border-warm-gray/50 py-6 text-center
                    text-sm text-ink-gray/45 dark:border-warm-gray-dark/50 dark:text-rice-white-dim/40"
                >
                  这一系列还空着，下一篇会先落在这里
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
