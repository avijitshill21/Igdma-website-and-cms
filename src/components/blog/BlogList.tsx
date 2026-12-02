"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { BlogPostDto } from "@/types/blog";

interface BlogListProps {
  posts: BlogPostDto[];
}

export function BlogList({ posts }: BlogListProps) {
  const categories = useMemo(() => {
    const names = new Set<string>();
    for (const post of posts) {
      if (post.categories.length === 0) {
        names.add("Insights");
      } else {
        for (const cat of post.categories) {
          names.add(cat.name);
        }
      }
    }
    return ["All", ...Array.from(names)];
  }, [posts]);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((post) => {
      if (post.categories.length === 0) return selectedCategory === "Insights";
      return post.categories.some((cat) => cat.name === selectedCategory);
    });
  }, [posts, selectedCategory]);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter articles by category"
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl px-4 py-2 font-heading text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-electric-500 sm:text-sm ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "border border-slate-200 bg-surface-subtle text-navy-900 hover:border-electric-500/50 hover:bg-white"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {filteredPosts.map((post) => {
          const primaryCategory = post.categories[0]?.name ?? "Insights";
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-surface-subtle/70 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-electric-500/50 hover:bg-white hover:shadow-md hover:shadow-navy-900/5 focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              <div>
                {post.featuredImageUrl ? (
                  <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <Image
                      src={post.featuredImageUrl}
                      alt={post.featuredImageAlt || post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition group-hover:scale-105"
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {primaryCategory}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {post.readingTimeMinutes} min read
                  </span>
                </div>

                <h2 className="mt-4 font-heading text-lg font-bold leading-snug text-navy-900 group-hover:text-electric-600">
                  {post.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs">
                <span className="text-slate-500">{post.authorName}</span>
                <span className="inline-flex items-center gap-1.5 font-heading font-semibold text-electric-600">
                  <span>Read article</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
