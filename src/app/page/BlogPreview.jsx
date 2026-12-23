import Link from "next/link";
import { getPostTopics } from "@/lib/blog-display.mjs";

const BlogPreview = ({
  publishedDate,
  name,
  summary,
  slug,
  keywords,
  featured = false,
}) => {
  const topics = getPostTopics({ keywords });
  const Heading = featured ? "h2" : "h3";
  const linkStyle = featured
    ? "group block rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.06] via-card to-card p-5 shadow-sm transition-all hover:border-primary/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-8"
    : "group -mx-2 block rounded-xl px-2 py-5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <Link href={`/${slug}`} className={linkStyle}>
      <article className="space-y-3">
        <time className="block text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
          {publishedDate}
        </time>
        <Heading
          className={`blog-preview-text font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary ${
            featured
              ? "text-2xl leading-tight sm:text-3xl"
              : "text-lg leading-snug sm:text-xl"
          }`}
        >
          {name}
        </Heading>
        <p
          className={`blog-preview-text leading-7 text-muted-foreground ${
            featured ? "text-base sm:text-lg" : "text-sm sm:text-base"
          }`}
        >
          {summary}
        </p>
        {topics.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {topics.map((topic) => (
              <span
                key={topic}
                className="blog-preview-text inline-flex max-w-full items-center rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </article>
    </Link>
  );
};

export default BlogPreview;
