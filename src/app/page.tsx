import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/landing/hero";
import { Footer } from "@/components/layout/footer";
import { getThemeCounts } from "@/lib/posts";
import { siteConfig, type ThemeSlug } from "@/config/site";
import { LazySections } from "@/components/landing/lazy-sections";

export default function HomePage() {
  // 首页不再展示最新文章，改为三个主题的入口与实时计数
  const postCounts = getThemeCounts();
  const themeCounts: Record<ThemeSlug, number> = {
    // 探索 / 可能 来自文章聚合；创造 = 项目作品数（不来自文章）
    explore: postCounts.explore,
    create: siteConfig.projects.cards.length,
    possible: postCounts.possible,
  };

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <LazySections themeCounts={themeCounts} />
      </main>
      <Footer />
    </>
  );
}
