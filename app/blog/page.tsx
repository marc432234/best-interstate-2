import type { Metadata } from "next";
import BlogExplorer from "@/components/BlogExplorer";
import { getAllPublishedPosts, getBlogCategories } from "@/lib/blog-data";
import "./blog.css";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Moving Tips & Guides | Best Interstate Moving + Storage",
  description:
    "Read moving tips, packing guides, storage advice, and relocation resources from Best Interstate Moving + Storage.",
  alternates: {
    canonical: "https://bestinterstatemovingandstorage.com/blog/",
  },
};

export default async function BlogPage() {
  const [categories, posts] = await Promise.all([
    getBlogCategories(),
    getAllPublishedPosts(),
  ]);

  return (
    <div className="blog-list-page">
      <div className="blog-container">
        <div className="blog-hero">
          <h1>Moving tips, guides, and updates</h1>
          <p>
            Practical advice for packing, storage, interstate moves, and choosing the right
            moving support for your next relocation.
          </p>
        </div>

        <BlogExplorer posts={posts} categories={categories} />
      </div>
    </div>
  );
}
