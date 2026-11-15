import { PageHeader } from "@/components/blog/page-header";
import { TagCloud } from "@/components/blog/tag-cloud";
import { getAllTagsByCount, getTagCounts } from "@/lib/posts";

export const metadata = { title: "标签" };

export default function TagsPage() {
  const tags = getAllTagsByCount();
  const counts = getTagCounts();

  return (
    <>
      <PageHeader title="标签" subtitle="按关键词浏览所有文章" />
      <TagCloud tags={tags} counts={counts} />
    </>
  );
}
