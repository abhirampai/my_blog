export function getBlogSections(posts) {
  const sortedPosts = [...posts].sort(
    (a, b) => new Date(b.publishedDate) - new Date(a.publishedDate),
  );
  const [featured = null, ...archive] = sortedPosts;

  return { featured, archive };
}

export function getPostTopics(post) {
  return Array.isArray(post?.keywords) ? post.keywords.slice(0, 2) : [];
}
