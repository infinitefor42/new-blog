import { getAllPosts, getAllCategories, getAllTags } from "@/lib/posts";
import { siteConfig } from "@/config/site";
import type { MetadataRoute } from "next";

const BASE_URL = "https://caobowen.top";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const categories = getAllCategories();
  const tags = getAllTags();

  // 用最新文章日期作为站点级 lastModified 的稳定基准：
  // 原先取构建当天日期，会导致每次构建（哪怕内容没变）都让所有条目「看起来更新了」。
  const latestDate = posts[0]?.date ?? "1970-01-01";

  const postEntries = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: post.date,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const categoryEntries = categories.map((cat) => ({
    url: `${BASE_URL}/blog/categories/${encodeURIComponent(cat)}`,
    lastModified: latestDate,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const tagEntries = tags.map((tag) => ({
    url: `${BASE_URL}/blog/tags/${encodeURIComponent(tag)}`,
    lastModified: latestDate,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const subjectEntries = siteConfig.subjects.map((subject) => ({
    url: `${BASE_URL}/blog/subjects/${subject.slug}`,
    lastModified: latestDate,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // 主题聚合页（无限探索 / 无限可能）——「无限创造」指向首页项目区，无独立页面，故跳过
  const themeEntries = siteConfig.themes.items
    .filter((theme) => theme.href.startsWith("/blog/themes/"))
    .map((theme) => ({
      url: `${BASE_URL}${theme.href}`,
      lastModified: latestDate,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

  return [
    {
      url: BASE_URL,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/guestbook`,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/memory-tree`,
      lastModified: latestDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog/archive`,
      lastModified: latestDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog/search`,
      lastModified: latestDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...postEntries,
    ...categoryEntries,
    ...tagEntries,
    ...subjectEntries,
    ...themeEntries,
  ];
}
