import { blogs } from "./constants";
import BlogPreview from "./BlogPreview";
import { getBlogSections } from "@/lib/blog-display.mjs";

const BlogPreviews = () => {
  const { featured, archive } = getBlogSections(blogs);

  if (!featured) {
    return (
      <p className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-muted-foreground">
        No posts yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="latest-writing-heading">
        <h1
          id="latest-writing-heading"
          className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary"
        >
          Latest writing
        </h1>
        <BlogPreview {...featured} featured />
      </section>

      {archive.length > 0 && (
        <section aria-labelledby="archive-heading">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2
              id="archive-heading"
              className="text-xl font-semibold tracking-tight"
            >
              More writing
            </h2>
            <span className="text-xs text-muted-foreground sm:text-sm">
              {archive.length} {archive.length === 1 ? "article" : "articles"}
            </span>
          </div>
          <div className="divide-y divide-border">
            {archive.map((blog) => (
              <div key={blog.slug} className="py-2 first:pt-0 last:pb-0">
                <BlogPreview {...blog} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogPreviews;
