import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Link2,
  Sparkles,
  Tag,
  User,
} from "lucide-react";
import { blogApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";

// Reuses the site banner from Contacts; swap with a dedicated blog banner anytime
const heroBannerImg =
  "https://res.cloudinary.com/kpuio2i4/image/upload/q_auto/f_auto/v1796289844/Gemini_Generated_Image_7k1g877k1g877k1g_sq6pm9.jpg";

// Date only, in Dhaka time. Exported so the blog pages can reuse it.
export const formatPostDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      })
    : "";

const getReadTime = (post) => {
  if (!post?.content) return null;
  const words = post.content.trim().split(/\s+/).filter(Boolean).length;
  if (!words) return null;
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

const getPageNumbers = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, "...", total];
  if (current >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
};

const ReadingProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#48AD3E] via-[#68D35E] to-[#1F2A8C] pointer-events-none"
    />
  );
};

/* ================= FEATURED LEAD POST (PAGE 1) ================= */
const FeaturedBlogCard = ({ post }) => {
  const readTime = getReadTime(post);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group mb-10 overflow-hidden rounded-[10px] border border-[#48AD3E]/20 bg-white shadow-[0_18px_50px_rgba(31,42,140,0.07)] transition-colors duration-300 hover:border-[#48AD3E]/50"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Image */}
        <Link
          to={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] lg:aspect-auto lg:min-h-[380px] lg:col-span-7 overflow-hidden bg-[#F7F4EB]"
        >
          {post.coverImage?.url ? (
            <img
              src={post.coverImage.url}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
              <BookOpen className="h-10 w-10 text-[#48AD3E]/40" />
              <span className="text-sm font-medium">Nature&apos;s Dairy Story</span>
            </div>
          )}

          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#48AD3E] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#48AD3E]/25">
            <Sparkles className="h-3.5 w-3.5" />
            Featured Story
          </span>
        </Link>

        {/* Right Content */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10 bg-gradient-to-br from-white to-[#F7F4EB]/55">
          <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#48AD3E]" />
                {formatPostDate(post.publishedAt || post.createdAt)}
              </span>
              {readTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#48AD3E]" />
                  {readTime}
                </span>
              )}
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#48AD3E]" />
                  {post.author}
                </span>
              )}
            </div>

            {post.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    className="rounded-[10px] border border-[#48AD3E]/20 bg-[#F7F4EB] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#48AD3E]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            <h2 className="mt-4 text-2xl sm:text-3xl outfit-bold leading-[1.2] tracking-tight text-[#1F2A8C]">
              <Link to={`/blog/${post.slug}`} className="transition-colors hover:text-[#48AD3E]">
                {post.title}
              </Link>
            </h2>

            {post.excerpt && (
              <p className="mt-4 line-clamp-4 text-sm sm:text-[15px] leading-relaxed text-slate-600 dm-medium">
                {post.excerpt}
              </p>
            )}
          </div>

          <div className="mt-7 pt-5 border-t border-slate-200/70">
            <Link
              to={`/blog/${post.slug}`}
              className="group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-[#48AD3E] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/20 transition-colors"
            >
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-52 w-52 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover/btn:scale-125 pointer-events-none" />
              <span className="relative z-10">Read article</span>
              <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

/* ================= STANDARD BLOG CARD ================= */
const BlogCard = ({ post }) => {
  const readTime = getReadTime(post);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-slate-200/90 bg-white shadow-[0_10px_30px_rgba(31,42,140,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#48AD3E]/50 hover:shadow-[0_18px_44px_rgba(31,42,140,0.1)]">
      <Link to={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#F7F4EB]">
        {post.coverImage?.url ? (
          <img
            src={post.coverImage.url}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-slate-400">
            <BookOpen className="h-8 w-8 text-[#48AD3E]/40" />
            <span className="text-xs font-medium">No image</span>
          </div>
        )}

        {post.tags?.[0] && (
          <span className="absolute left-3 top-3 rounded-[10px] border border-white/60 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#1F2A8C] shadow-xs backdrop-blur-xs">
            {post.tags[0]}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-[#48AD3E]" />
            {formatPostDate(post.publishedAt || post.createdAt)}
          </span>
          {readTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#48AD3E]" />
              {readTime}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-lg sm:text-xl outfit-bold leading-snug text-[#1F2A8C]">
          <Link to={`/blog/${post.slug}`} className="transition-colors hover:text-[#48AD3E]">
            {post.title}
          </Link>
        </h3>

        {post.excerpt && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dm-medium">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <Link
              to={`/blog/${post.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#48AD3E] transition-colors hover:text-[#1F2A8C]"
            >
              <span>Read more</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            {post.author && (
              <span className="max-w-[140px] truncate text-xs font-medium text-slate-400">
                {post.author}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

/* ================= SHARED STOREFRONT CTA STRIP ================= */
const DairyJournalCta = () => (
  <div className="relative overflow-hidden rounded-[10px] border border-[#48AD3E]/30 bg-gradient-to-br from-[#F7F4EB] via-[#F7F4EB] to-[#48AD3E]/12 p-6 sm:p-9">
    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
      <div className="max-w-xl">
        <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#48AD3E]/25 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#48AD3E]">
          <Sparkles className="h-3.5 w-3.5" />
          From Farm to Doorstep
        </span>
        <h3 className="mt-3 text-xl sm:text-2xl outfit-bold text-[#1F2A8C]">
          Bring pure cow milk to your morning routine
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dm-medium leading-relaxed">
          Order fresh dairy anytime or start a flexible monthly milk plan with daily, alternate-day, or weekday delivery.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <Link
          to="/subscribe"
          className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-[#1F2A8C] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#1F2A8C]/20 transition-colors"
        >
          <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-52 w-52 rounded-full bg-[#48AD3E] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
          <span className="relative z-10">Subscribe monthly</span>
        </Link>

        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border-2 border-[#48AD3E] bg-white px-5 py-2.5 text-sm font-bold text-[#1F2A8C] transition hover:bg-[#48AD3E] hover:text-white"
        >
          <span>Shop products</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </div>
);

/* ================= BLOG LIST VIEW (/blog) ================= */
const BlogListView = () => {
  const [page, setPage] = useState(1);

  const { data, isPending, isFetching, error } = useQuery({
    queryKey: ["blog", page],
    queryFn: () => blogApi.list({ page, limit: 9 }),
    placeholderData: keepPreviousData,
  });

  const featured = data?.featured;
  const posts = data?.posts || [];
  const pagination = data?.pagination;
  const featuredPost = page === 1 ? featured : null;
  const gridPosts = featuredPost
    ? posts.filter((p) => p._id !== featuredPost._id)
    : posts;
  const hasAnyPosts = Boolean(featuredPost) || gridPosts.length > 0;

  const goToPage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full overflow-hidden bg-white">
      {/* Top Hero Banner with Bottom Wave */}
      <section
        style={{ backgroundImage: `url(${heroBannerImg})` }}
        className="relative flex h-72 sm:h-84 lg:h-96 w-full items-center justify-center overflow-hidden bg-[#1F2A8C] bg-cover bg-center bg-no-repeat md:bg-fixed"
      >
        <div className="absolute inset-0 bg-[#101854]/68" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-2xl px-4 pb-8 text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#68D35E] backdrop-blur-xs">
            <BookOpen className="h-3.5 w-3.5" />
            Our Blog
          </span>
          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-[50px] outfit-bold tracking-tight text-white">
            Fresh stories from the farm
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/85 dm-medium">
            Tips, nutrition guides, and updates about pure dairy from Nature&apos;s Dairy.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/90">
            <Link to="/" className="transition-colors hover:text-[#68D35E]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#68D35E]" />
            <span className="text-[#68D35E]">Blog</span>
          </div>
        </motion.div>

        {/* Bottom Organic Wave Divider */}
        <div className="pointer-events-none absolute -bottom-px left-0 z-20 w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 sm:h-16 lg:h-20 w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0,65 C260,95 460,20 720,28 C980,36 1180,88 1440,52 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* Main Content */}
      <section className="relative bg-gradient-to-b from-white via-[#F7F4EB]/35 to-white pb-20 pt-10 sm:pt-14">
        <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
          {error && (
            <div
              role="alert"
              className="mb-8 flex items-center justify-center gap-2.5 rounded-[10px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{getErrorMessage(error)}</span>
            </div>
          )}

          {isPending ? (
            <div className="space-y-8">
              <div className="grid overflow-hidden rounded-[10px] border border-slate-200 bg-white lg:grid-cols-12">
                <div className="aspect-16/10 lg:col-span-7 animate-pulse bg-slate-100" />
                <div className="space-y-4 p-8 lg:col-span-5">
                  <div className="h-4 w-1/3 animate-pulse rounded-[10px] bg-slate-100" />
                  <div className="h-8 w-5/6 animate-pulse rounded-[10px] bg-slate-100" />
                  <div className="h-20 w-full animate-pulse rounded-[10px] bg-slate-50" />
                  <div className="h-11 w-36 animate-pulse rounded-[10px] bg-emerald-50" />
                </div>
              </div>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-[10px] border border-slate-200 bg-white" />
                ))}
              </div>
            </div>
          ) : !hasAnyPosts && !error ? (
            <div className="mx-auto max-w-md rounded-[10px] border border-[#48AD3E]/20 bg-[#F7F4EB]/50 p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[10px] bg-white text-[#48AD3E] shadow-xs">
                <BookOpen className="h-6 w-6" />
              </div>
              <p className="mt-4 text-2xl outfit-bold text-[#1F2A8C]">No posts yet</p>
              <p className="mt-2 text-sm text-slate-600 dm-medium">
                Please check back soon for fresh stories, recipes, and updates from our farm.
              </p>
              <Link
                to="/products"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#48AD3E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1F2A8C]"
              >
                Explore products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className={`transition-opacity duration-200 ${isFetching ? "opacity-70" : "opacity-100"}`}>
              {/* Admin-picked Featured Post on Page 1 */}
              {featuredPost && <FeaturedBlogCard post={featuredPost} />}

              {/* Post Grid */}
              {gridPosts.length > 0 && (
                <>
                  <div className="mb-6 flex items-center justify-between border-b border-slate-200/80 pb-3.5">
                    <h2 className="text-xl sm:text-2xl outfit-bold text-[#1F2A8C]">
                      {page === 1 ? "Latest articles" : `Articles · Page ${page}`}
                    </h2>
                    {pagination?.total > 0 && (
                      <span className="rounded-[10px] border border-[#48AD3E]/20 bg-[#F7F4EB] px-3 py-1 text-xs font-bold text-[#1F2A8C]">
                        {pagination.total} {pagination.total === 1 ? "post" : "posts"}
                      </span>
                    )}
                  </div>

                  <motion.div
                    key={page}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    {gridPosts.map((post) => (
                      <BlogCard key={post._id} post={post} />
                    ))}
                  </motion.div>
                </>
              )}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-2 text-sm">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] hover:text-[#48AD3E] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {getPageNumbers(pagination.page, pagination.pages).map((num, idx) =>
                num === "..." ? (
                  <span key={`dots-${idx}`} className="px-2 text-slate-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={num}
                    type="button"
                    onClick={() => goToPage(num)}
                    aria-current={num === pagination.page ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-[10px] border px-3 font-bold transition cursor-pointer ${
                      num === pagination.page
                        ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-sm shadow-[#48AD3E]/25"
                        : "border-slate-200 bg-white text-[#1F2A8C] hover:border-[#48AD3E] hover:text-[#48AD3E]"
                    }`}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => goToPage(page + 1)}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] hover:text-[#48AD3E] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Storefront CTA Strip */}
          <div className="mt-16">
            <DairyJournalCta />
          </div>
        </div>
      </section>
    </div>
  );
};

/* ================= SAFE CONTENT FORMATTER ================= */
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
          <h3 key={i} className="mt-8 text-xl sm:text-[22px] outfit-bold leading-snug text-[#1F2A8C]">
            {b.slice(4)}
          </h3>
        );
      }
      if (b.startsWith("## ")) {
        return (
          <h2
            key={i}
            className="mt-11 border-l-4 border-[#48AD3E] pl-4 text-2xl sm:text-[28px] outfit-bold leading-tight text-[#1F2A8C]"
          >
            {b.slice(3)}
          </h2>
        );
      }

      const lines = b.split("\n");
      if (lines.every((l) => l.trim().startsWith("- "))) {
        return (
          <ul
            key={i}
            className="mt-5 space-y-2.5 rounded-[10px] border border-[#48AD3E]/15 bg-[#F7F4EB]/55 p-5 sm:p-6"
          >
            {lines.map((l, j) => (
              <li key={j} className="flex items-start gap-3 text-[15.5px] sm:text-[16.5px] leading-relaxed text-slate-700 dm-medium">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#48AD3E]" />
                <span>{l.trim().slice(2)}</span>
              </li>
            ))}
          </ul>
        );
      }

      return (
        <p key={i} className="mt-5 whitespace-pre-line text-[16px] sm:text-[17px] leading-[1.85] text-slate-700 dm-medium">
          {b}
        </p>
      );
    });

/* ================= SINGLE BLOG POST VIEW (/blog/:slug) ================= */
const BlogPostView = () => {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const { data, isPending, error } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => blogApi.get(slug),
  });
  const post = data?.post;
  const related = data?.related || [];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCopied(false);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard API unavailable in some non-HTTPS contexts
    }
  };

  if (isPending) {
    return (
      <div className="min-h-[75vh] bg-linear-to-b from-[#F7F4EB]/70 to-white py-12">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6">
          <div className="h-9 w-52 animate-pulse rounded-[10px] bg-white" />
          <div className="h-12 w-4/5 animate-pulse rounded-[10px] bg-white" />
          <div className="h-5 w-1/2 animate-pulse rounded-[10px] bg-white" />
          <div className="aspect-video w-full animate-pulse rounded-[10px] bg-white" />
          <div className="mx-auto max-w-3xl space-y-3 pt-4">
            <div className="h-4 w-full animate-pulse rounded-[10px] bg-slate-100" />
            <div className="h-4 w-5/6 animate-pulse rounded-[10px] bg-slate-100" />
            <div className="h-4 w-4/6 animate-pulse rounded-[10px] bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F7F4EB]/50 px-4 py-20 text-center">
        <div className="max-w-md rounded-[10px] border border-[#48AD3E]/20 bg-white p-9 shadow-[0_14px_40px_rgba(31,42,140,0.06)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[10px] bg-[#F7F4EB] text-[#48AD3E]">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="mt-4 text-2xl outfit-bold text-[#1F2A8C]">
            {notFound ? "Post not found" : getErrorMessage(error)}
          </p>
          <p className="mt-2 text-sm text-slate-500 dm-medium">
            This post may have been removed or is not published yet.
          </p>
          <Link
            to="/blog"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#48AD3E] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#1F2A8C]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to blog</span>
          </Link>
        </div>
      </div>
    );
  }

  const readTime = getReadTime(post);

  return (
    <div className="relative w-full bg-linear-to-b from-[#F7F4EB]/75 via-[#F7F4EB]/25 to-white pb-20 pt-8 sm:pt-11">
      <ReadingProgressBar />

      {/* Article Header & Hero Image */}
      <article className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-[10px] border border-[#48AD3E]/15 bg-white/90 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-500 shadow-2xs"
        >
          <Link to="/" className="transition-colors hover:text-[#48AD3E]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
          <Link to="/blog" className="transition-colors hover:text-[#48AD3E]">
            Blog
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
          <span className="max-w-55 sm:max-w-85 truncate font-bold text-[#1F2A8C]">
            {post.title}
          </span>
        </nav>

        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {post.tags?.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-[10px] bg-[#48AD3E]/10 px-3 py-1 text-xs font-bold text-[#48AD3E]"
                >
                  <Tag className="h-3 w-3" />
                  {t}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-[44px] outfit-bold leading-[1.16] tracking-tight text-[#1F2A8C]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-600 dm-medium">
              {post.excerpt}
            </p>
          )}

          {/* Meta & Share Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200/80 py-4 text-xs sm:text-sm font-medium text-slate-500">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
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
              {readTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#48AD3E]" />
                  {readTime}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                copied
                  ? "border-[#48AD3E] bg-[#48AD3E] text-white"
                  : "border-slate-200 bg-white text-[#1F2A8C] hover:border-[#48AD3E] hover:text-[#48AD3E]"
              }`}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
              <span>{copied ? "Link copied" : "Copy link"}</span>
            </button>
          </div>
        </motion.header>

        {/* Hero Cover Image */}
        {post.coverImage?.url && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 overflow-hidden rounded-[10px] border border-[#48AD3E]/15 bg-[#F7F4EB] shadow-[0_18px_50px_rgba(31,42,140,0.08)]"
          >
            <img
              src={post.coverImage.url}
              alt={post.title}
              className="aspect-video w-full object-cover"
            />
          </motion.div>
        )}

        {/* Focused Reading Column */}
        <div className="mx-auto mt-10 max-w-3xl">
          <div className="text-[16px] text-slate-700">{renderContent(post.content)}</div>

          {/* Tags & Footer Actions */}
          <div className="mt-12 flex flex-col gap-5 border-t border-slate-200 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 self-start rounded-[10px] border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] hover:text-[#48AD3E]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All posts</span>
            </Link>

            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-[10px] border border-[#48AD3E]/20 bg-[#F7F4EB] px-3.5 py-1.5 text-xs font-bold text-[#1F2A8C]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* In-Post Dairy Subscription CTA */}
          <div className="mt-12">
            <DairyJournalCta />
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-slate-200/70 bg-[#F7F4EB]/45 py-16">
          <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#48AD3E]">
                  Keep Reading
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl outfit-bold text-[#1F2A8C]">
                  More from the blog
                </h2>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#48AD3E] transition-colors hover:text-[#1F2A8C]"
              >
                <span>View all posts</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <BlogCard key={p._id} post={p} />
              ))}
            </div>
          </div>
        </section>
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