"use client";

import MarkdownPreview from "@uiw/react-markdown-preview";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import remarkDirectiveRehype from "remark-directive-rehype";
import remarkDirective from "remark-directive";
import { IMAGE_BLUR_DATA_URL } from "./constants";
import Link from "next/link";
import { useTheme } from "next-themes";
import { createElement, useEffect, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getMarkdownHeadingOffset,
  getRenderedHeadingLevel,
} from "@/lib/markdown-heading-levels.mjs";

const markdownHeadingClasses = {
  2: "text-2xl sm:text-3xl",
  3: "text-xl sm:text-2xl",
  4: "text-lg sm:text-xl",
  5: "text-base sm:text-lg",
  6: "text-sm sm:text-base",
};

const Blog = ({ readingTimeText, publishedDate, name, blogContent }) => {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const headingOffset = useMemo(
    () => getMarkdownHeadingOffset(blogContent),
    [blogContent],
  );
  const renderMarkdownHeading = (sourceLevel) =>
    function MarkdownHeading({ children }) {
      const level = getRenderedHeadingLevel(sourceLevel, headingOffset);
      return createElement(
        `h${level}`,
        {
          className: `scroll-m-20 font-semibold leading-tight tracking-tight first:mt-0 ${markdownHeadingClasses[level]}`,
        },
        children[children.length - 1],
      );
    };

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <article className="w-full">
      <header className="space-y-4 border-b border-border pb-6">
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {name}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <time>{publishedDate}</time>
          <Badge
            variant="outline"
            className="rounded-full border-border bg-muted/50 font-medium text-muted-foreground"
          >
            {readingTimeText} read
          </Badge>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[70ch] pt-8">
        {mounted ? (
          <div className="article-prose pb-8" data-color-mode={theme}>
            <MarkdownPreview
              className="article-markdown"
              style={{ backgroundColor: "transparent" }}
              source={blogContent}
              rehypePlugins={[
                [
                  rehypeSanitize,
                  {
                    ...defaultSchema,
                    attributes: {
                      ...defaultSchema.attributes,
                      svg: [
                        "className",
                        "hidden",
                        "viewBox",
                        "fill",
                        "height",
                        "width",
                      ],
                      path: ["fill-rule", "d"],
                      div: [
                        "className",
                        "class",
                        "data-code",
                        ...(defaultSchema.attributes?.div || []),
                      ],
                    },
                    tagNames: [
                      ...(defaultSchema.tagNames || []),
                      "svg",
                      "path",
                      "div",
                    ],
                  },
                ],
                remarkDirectiveRehype,
                remarkDirective,
              ]}
              components={{
                h1: renderMarkdownHeading(1),
                h2: renderMarkdownHeading(2),
                h3: renderMarkdownHeading(3),
                h4: renderMarkdownHeading(4),
                h5: renderMarkdownHeading(5),
                h6: renderMarkdownHeading(6),
                a: ({ children, href }) => {
                  return (
                    <Link
                      href={href}
                      target="_blank"
                      rel="no-referrer"
                      aria-label={href}
                    >
                      {children}
                    </Link>
                  );
                },
                img: ({ src, alt, title }) => {
                  return (
                    <span className="my-8 flex flex-col items-center space-y-3 rounded-xl border border-border bg-muted/40 p-3 shadow-sm sm:p-4">
                      <Image
                        src={src}
                        alt={alt}
                        title={title}
                        width={500}
                        height={250}
                        className="h-auto w-full rounded-lg"
                        placeholder="blur"
                        blurDataURL={IMAGE_BLUR_DATA_URL}
                        loading="lazy"
                      />
                      <span className="text-center text-sm text-muted-foreground">
                        {title}
                      </span>
                    </span>
                  );
                },
              }}
            />
          </div>
        ) : (
          <div className="space-y-5 pb-8">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-56 w-full rounded-xl" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-10/12" />
          </div>
        )}
      </div>
    </article>
  );
};

export default Blog;
