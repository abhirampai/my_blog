import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { blogs } from "@/app/page/constants";

export async function GET(request, { params }) {
  const { slug } = await params;
  if (!blogs.some((blog) => blog.slug === slug)) {
    return new Response("Not Found\n", { status: 404 });
  }

  const postPath = join(process.cwd(), "src", "_blogs", `${slug}.md`);
  let markdown;
  try {
    markdown = await readFile(postPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return new Response("Not Found\n", { status: 404 });
    }
    throw error;
  }

  const headers = new Headers({
    "Content-Type": "text/markdown; charset=utf-8",
    "Cache-Control": "private, no-store",
    Vary: "User-Agent, Accept",
  });
  const canonicalUrl = new URL(`/${slug}`, request.url).toString();
  headers.set("Link", `<${canonicalUrl}>; rel="canonical"`);

  if (request.headers.get("x-markdown-request-type") !== "canonical") {
    headers.set("X-Robots-Tag", "noindex");
  }

  return new Response(markdown, { headers });
}
