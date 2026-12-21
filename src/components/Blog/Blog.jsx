import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, User } from "lucide-react";
import { blogApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";

// Date only, in Dhaka time. Exported so the blog pages can reuse it.
export const formatPostDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })
    : "";

const BlogCard = ({ post }) => (
  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#48AD3E]/15 bg-white shadow-[0_14px_40px_rgba(31,42,140,0.06)] transition-shadow hover:shadow-[0_18px_50px_rgba(31,42,140,0.12)]">
    <Link to={`/blog/${post.slug}`} className="block aspect-[16/10] overflow-hidden bg-[#F7F4EB]">
      {post.coverImage?.url ? (
        <img
          src={post.coverImage.url}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">No image</div>
      )}
    </Link>

    <div className="flex flex-1 flex-col p-6">
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <CalendarDays className="h-3.5 w-3.5 text-[#48AD3E]" />
        {formatPostDate(post.publishedAt || post.createdAt)}
      </p>

      <h3 className="mt-2 text-xl font-bold leading-snug text-[#1F2A8C]">
        <Link to={`/blog/${post.slug}`} className="transition-colors hover:text-[#48AD3E]">
          {post.title}
        </Link>
      </h3>

      {post.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>}

      <Link
        to={`/blog/${post.slug}`}
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-[#48AD3E] transition-colors hover:text-[#1F2A8C]"
      >
        Read more
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  </article>
);


const BlogListView = () => {
  const [page, setPage] = useState(1);

  const { data, isPending, error } = useQuery({
    queryKey: ["blog", page],
    queryFn: () => blogApi.list({ page, limit: 9 }),
    placeholderData: keepPreviousData,
  });

  const posts = data?.posts || [];
  const pagination = data?.pagination;

  const goToPage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-[70vh] w-full bg-gradient-to-b from-[#F7F4EB]/70 to-white pb-20 pt-10">
      <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#48AD3E]">Our Blog</p>
          <h1 className="mt-2 text-3xl font-bold text-[#1F2A8C] sm:text-4xl">Fresh stories from the farm</h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Tips, news and everything about pure dairy from Nature&apos;s Dairy.
          </p>
        </div>

        {error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
            {getErrorMessage(error)}
          </p>
        )}

        {isPending ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-white shadow-xs" />
            ))}
          </div>
        ) : posts.length === 0 && !error ? (
          <div className="mx-auto max-w-md rounded-3xl border border-[#48AD3E]/20 bg-white p-9 text-center">
            <p className="text-xl font-bold text-[#1F2A8C]">No posts yet</p>
            <p className="mt-2 text-sm text-slate-500">Please check back soon for new stories.</p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
          </div>
        )}

        {pagination && pagination.pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 text-sm">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
              className="rounded-full border-2 border-slate-200 bg-white px-5 py-2 font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-slate-500">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => goToPage(page + 1)}
              className="rounded-full border-2 border-slate-200 bg-white px-5 py-2 font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


// Very small formatter, no HTML is ever injected:
//   blank line = new paragraph, "## " = heading, "### " = small heading, lines starting with "- " = bullet list
const renderContent = (text = "") =>
  text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block, i) => {
      const b = block.trim();
      if (!b) return null;

      if (b.startsWith("### ")) {
        return (
          <h3 key={i} className="mt-8 text-xl font-bold text-[#1F2A8C]">
            {b.slice(4)}
          </h3>
        );
      }
      if (b.startsWith("## ")) {
        return (
          <h2 key={i} className="mt-10 text-2xl font-bold text-[#1F2A8C]">
            {b.slice(3)}
          </h2>
        );
      }

      const lines = b.split("\n");
      if (lines.every((l) => l.trim().startsWith("- "))) {
        return (
          <ul key={i} className="mt-4 list-disc space-y-1.5 pl-6">
            {lines.map((l, j) => (
              <li key={j}>{l.trim().slice(2)}</li>
            ))}
          </ul>
        );
      }

      return (
        <p key={i} className="mt-4 whitespace-pre-line">
          {b}
        </p>
      );
    });

const BlogPostView = () => {
  const { slug } = useParams();

  const { data, isPending, error } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => blogApi.get(slug),
  });
  const post = data?.post;
  const related = data?.related || [];

  if (isPending) {
    return (
      <div className="min-h-[70vh] bg-[#F7F4EB]/50 py-12">
        <div className="mx-auto max-w-3xl space-y-5 px-4">
          <div className="h-5 w-48 animate-pulse rounded-full bg-white" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-white" />
          <div className="aspect-[16/9] w-full animate-pulse rounded-3xl bg-white" />
          <div className="h-40 w-full animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F7F4EB]/50 px-4 py-20 text-center">
        <div className="max-w-md rounded-3xl border border-[#48AD3E]/20 bg-white p-9">
          <p className="text-2xl font-bold text-[#1F2A8C]">{notFound ? "Post not found" : getErrorMessage(error)}</p>
          <p className="mt-2 text-sm text-slate-500">This post may have been removed or is not published yet.</p>
          <Link
            to="/blog"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#48AD3E] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#1F2A8C]"
          >
            Back to blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gradient-to-b from-[#F7F4EB]/70 via-[#F7F4EB]/30 to-white pb-20 pt-8 sm:pt-11">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#48AD3E]/15 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-500 shadow-2xs sm:text-sm"
        >
          <Link to="/" className="transition-colors hover:text-[#48AD3E]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#48AD3E]" />
          <Link to="/blog" className="transition-colors hover:text-[#48AD3E]">
            Blog
          </Link>
        </nav>

        <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1F2A8C] sm:text-4xl">{post.title}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-[#48AD3E]" />
            {formatPostDate(post.publishedAt || post.createdAt)}
          </span>
          {post.author && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-[#48AD3E]" />
              {post.author}
            </span>
          )}
        </div>

        {post.coverImage?.url && (
          <img
            src={post.coverImage.url}
            alt={post.title}
            className="mt-7 aspect-[16/9] w-full rounded-3xl border border-[#48AD3E]/15 object-cover shadow-[0_18px_50px_rgba(31,42,140,0.07)]"
          />
        )}

        <div className="mt-8 text-[16px] leading-relaxed text-slate-700">{renderContent(post.content)}</div>

        {post.tags?.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
            {post.tags.map((t) => (
              <span key={t} className="rounded-full bg-[#F7F4EB] px-3.5 py-1 text-xs font-bold text-[#1F2A8C]">
                {t}
              </span>
            ))}
          </div>
        )}

        <Link to="/blog" className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-[#1F2A8C] transition-colors hover:text-[#48AD3E]">
          <ArrowLeft className="h-4 w-4" />
          All posts
        </Link>
      </div>

      {related.length > 0 && (
        <div className="mx-auto mt-16 max-w-360 px-4 sm:px-6 lg:px-10">
          <h2 className="mb-6 text-2xl font-bold text-[#1F2A8C]">More from the blog</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <BlogCard key={p._id} post={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// One page for both routes: /blog (list) and /blog/:slug (single post)
const Blog = () => {
  const { slug } = useParams();
  return slug ? <BlogPostView /> : <BlogListView />;
};

export default Blog;