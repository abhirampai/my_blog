import { NextResponse } from "next/server";

import { blogs } from "./app/page/constants";
import { acceptsMarkdown, isAiCrawler } from "./lib/ai-markdown.mjs";

const blogSlugs = new Set(blogs.map(({ slug }) => slug));

function rewriteToMarkdown(request, slug, requestType) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-markdown-request-type");
  requestHeaders.set("x-markdown-request-type", requestType);

  const target = new URL(`/markdown/${encodeURIComponent(slug)}`, request.url);
  return NextResponse.rewrite(target, {
    request: { headers: requestHeaders },
  });
}

export function middleware(request) {
  const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/markdown/")
  ) {
    return NextResponse.next();
  }

  const directMarkdownMatch = pathname.match(/^\/([^/]+)\.md$/);
  if (directMarkdownMatch) {
    let slug;
    try {
      slug = decodeURIComponent(directMarkdownMatch[1]);
    } catch {
      return new NextResponse("Not Found\n", { status: 404 });
    }

    return rewriteToMarkdown(request, slug, "alternate");
  }

  const articleMatch = pathname.match(/^\/([^/]+)$/);
  if (!articleMatch) return NextResponse.next();

  let slug;
  try {
    slug = decodeURIComponent(articleMatch[1]);
  } catch {
    return NextResponse.next();
  }

  if (!blogSlugs.has(slug)) return NextResponse.next();

  const userAgent = request.headers.get("user-agent") ?? "";
  const accept = request.headers.get("accept") ?? "";
  if (isAiCrawler(userAgent) || acceptsMarkdown(accept)) {
    return rewriteToMarkdown(request, slug, "canonical");
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
