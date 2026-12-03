"use client";

import { useEffect, useState } from "react";
import BlogCard from "./BlogCard";
import { POSTS_PER_PAGE } from "@/lib/blog-utils";
import type { BlogCategory, BlogPost } from "@/lib/blog-utils";

type BlogExplorerProps = {
  posts: BlogPost[];
  categories: BlogCategory[];
};

function readQuery() {
  if (typeof window === "undefined") {
    return { category: "", page: 1 };
  }
  const params = new URLSearchParams(window.location.search);
  const page = Number.parseInt(params.get("page") || "1", 10);
  return {
    category: params.get("category") || "",
    page: Number.isFinite(page) ? page : 1,
  };
}

function pageHref(page: number, categorySlug?: string) {
  const params = new URLSearchParams();
  if (categorySlug) {
    params.set("category", categorySlug);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/blog/${query ? `?${query}` : ""}`;
}

export default function BlogExplorer({ posts, categories }: BlogExplorerProps) {
  const [categorySlug, setCategorySlug] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);

  useEffect(() => {
    function sync() {
      const query = readQuery();
      setCategorySlug(query.category);
      setRequestedPage(query.page);
    }

    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const filtered = categorySlug
    ? posts.filter((post) => post.categories?.slug === categorySlug)
    : posts;
  const pages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const page = Math.min(Math.max(1, requestedPage), pages);
  const start = (page - 1) * POSTS_PER_PAGE;
  const visible = filtered.slice(start, start + POSTS_PER_PAGE);

  return (
    <>
      <div className="blog-filter-bar">
        <a href="/blog/" className={`blog-filter ${!categorySlug ? "blog-filter-active" : ""}`}>
          All posts
        </a>
        {categories.map((category) => (
          <a
            key={category.id}
            href={`/blog/?category=${encodeURIComponent(category.slug)}`}
            className={`blog-filter ${categorySlug === category.slug ? "blog-filter-active" : ""}`}
          >
            {category.name}
          </a>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="blog-empty">No published posts yet.</div>
      ) : (
        <div className="blog-grid">
          {visible.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {pages > 1 ? (
        <nav className="blog-pagination" aria-label="Blog pagination">
          {page > 1 ? (
            <a href={pageHref(page - 1, categorySlug)} className="blog-page-link">
              Previous
            </a>
          ) : null}
          {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
            <a
              key={item}
              href={pageHref(item, categorySlug)}
              className={`blog-page-link ${item === page ? "blog-page-link-active" : ""}`}
            >
              {item}
            </a>
          ))}
          {page < pages ? (
            <a href={pageHref(page + 1, categorySlug)} className="blog-page-link">
              Next
            </a>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
