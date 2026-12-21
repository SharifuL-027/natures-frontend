import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileClock,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Star,
  Tag,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { adminBlogApi, uploadApi } from "../../api/admin";
import { getErrorMessage } from "../../api/axios";
import { Badge, ErrorBox, Field, inputClass } from "./adminUi";
import Pager from "./Pager";
import { formatDateTime } from "./format";

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: { url: "", publicId: "" },
  author: "Nature's Dairy",
  tags: "",
  isPublished: false,
  isFeatured: false,
};

// API post -> form state
const toForm = (p) => ({
  title: p.title || "",
  slug: p.slug || "",
  excerpt: p.excerpt || "",
  content: p.content || "",
  coverImage: { url: p.coverImage?.url || "", publicId: p.coverImage?.publicId || "" },
  author: p.author || "",
  tags: (p.tags || []).join(", "),
  isPublished: Boolean(p.isPublished),
  isFeatured: Boolean(p.isFeatured),
});

// Form state -> API body
const toPayload = (f) => ({
  title: f.title.trim(),
  ...(f.slug.trim() && { slug: f.slug.trim() }),
  excerpt: f.excerpt.trim(),
  content: f.content.trim(),
  coverImage: f.coverImage,
  ...(f.author.trim() && { author: f.author.trim() }),
  tags: f.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean),
  isPublished: f.isPublished,
  isFeatured: f.isFeatured,
});

// Safe preview renderer matching the storefront Blog parser (no raw HTML injection)
const renderPreviewContent = (text = "") => {
  const cleaned = text.replace(/\r\n/g, "\n").trim();
  if (!cleaned) {
    return (
      <p className="py-10 text-center text-sm text-[#878A99]">
        Nothing to preview yet. Switch to Write and add your article content.
      </p>
    );
  }

  return cleaned.split(/\n{2,}/).map((block, i) => {
    const b = block.trim();
    if (!b) return null;

    if (b.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-5 text-lg font-bold text-[#405189]">
          {b.slice(4)}
        </h3>
      );
    }
    if (b.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-6 border-l-4 border-[#0AB39C] pl-3 text-xl font-bold text-[#405189]">
          {b.slice(3)}
        </h2>
      );
    }

    const lines = b.split("\n");
    if (lines.every((l) => l.trim().startsWith("- "))) {
      return (
        <ul key={i} className="mt-3 list-disc space-y-1 rounded-lg bg-[#F3F3F9]/70 py-3 pl-8 pr-4 text-sm text-[#495057]">
          {lines.map((l, j) => (
            <li key={j}>{l.trim().slice(2)}</li>
          ))}
        </ul>
      );
    }

    return (
      <p key={i} className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#495057]">
        {b}
      </p>
    );
  });
};

const KpiCard = ({ label, value, subtitle, icon: Icon, iconBg, iconColor, active, onClick }) => {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`group flex w-full items-center justify-between rounded-xl border bg-white p-5 text-left shadow-[0_1px_2px_rgba(56,65,74,0.08)] transition-all duration-200 ${
        onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_5px_15px_rgba(56,65,74,0.08)]" : ""
      } ${active ? "border-[#405189] ring-1 ring-[#405189]/25" : "border-[#E9EBEC]"}`}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#878A99]">{label}</p>
        <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#495057]">{value ?? "—"}</p>
        {subtitle && <p className="mt-1 truncate text-xs text-[#878A99]">{subtitle}</p>}
      </div>
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 ${
          onClick ? "group-hover:scale-105" : ""
        } ${iconBg} ${iconColor}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </Wrapper>
  );
};

const STATUS_TABS = [
  { value: "", label: "All Posts" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

const BlogTable = ({ onEdit }) => {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = { page, limit: 10, ...(q && { q }), ...(status && { status }) };
  const { data, isPending, isFetching, error } = useQuery({
    queryKey: ["admin", "blog", params],
    queryFn: () => adminBlogApi.list(params),
    placeholderData: keepPreviousData,
  });

  // Lightweight live counts for KPI summary cards (refreshed automatically on invalidate ["admin", "blog"])
  const totalStats = useQuery({
    queryKey: ["admin", "blog", "stats", "all"],
    queryFn: () => adminBlogApi.list({ page: 1, limit: 1 }),
  });
  const publishedStats = useQuery({
    queryKey: ["admin", "blog", "stats", "published"],
    queryFn: () => adminBlogApi.list({ page: 1, limit: 1, status: "published" }),
  });
  const draftStats = useQuery({
    queryKey: ["admin", "blog", "stats", "draft"],
    queryFn: () => adminBlogApi.list({ page: 1, limit: 1, status: "draft" }),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "blog"] });
    queryClient.invalidateQueries({ queryKey: ["blog"] });
    queryClient.invalidateQueries({ queryKey: ["blog-post"] });
  };

  const togglePublish = useMutation({
    mutationFn: (p) => adminBlogApi.update(p._id, { isPublished: !p.isPublished }),
    onSuccess: refresh,
  });
  // Featuring one post un-features the old one (done by the backend)
  const toggleFeatured = useMutation({
    mutationFn: (p) => adminBlogApi.update(p._id, { isFeatured: !p.isFeatured }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (p) => adminBlogApi.remove(p._id),
    onSuccess: refresh,
  });

  const onDelete = (p) => {
    if (window.confirm(`Delete "${p.title}"? This cannot be undone.`)) remove.mutate(p);
  };

  const handleStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const handleClearFilters = () => {
    setInput("");
    setQ("");
    setStatus("");
    setPage(1);
  };

  const posts = data?.posts || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(q || status);

  return (
    <div className="space-y-6">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E9EBEC] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(56,65,74,0.08)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#878A99]">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-[#405189]">Blog</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-[#495057] sm:text-2xl">Blog Management</h1>
          <p className="mt-0.5 text-sm text-[#878A99]">
            Write, organize, feature, and publish stories for the Nature&apos;s Dairy journal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEdit("new")}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-lg bg-[#0AB39C] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>New post</span>
        </button>
      </div>

      {/* ================= KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Posts"
          value={totalStats.data?.pagination?.total}
          subtitle="All articles in CMS"
          icon={FileText}
          iconBg="bg-[#405189]/10"
          iconColor="text-[#405189]"
          active={status === ""}
          onClick={() => handleStatusChange("")}
        />
        <KpiCard
          label="Published"
          value={publishedStats.data?.pagination?.total}
          subtitle="Live on storefront"
          icon={CheckCircle2}
          iconBg="bg-[#0AB39C]/10"
          iconColor="text-[#0AB39C]"
          active={status === "published"}
          onClick={() => handleStatusChange("published")}
        />
        <KpiCard
          label="Drafts"
          value={draftStats.data?.pagination?.total}
          subtitle="Unpublished entries"
          icon={FileClock}
          iconBg="bg-[#F7B84B]/15"
          iconColor="text-[#D99B26]"
          active={status === "draft"}
          onClick={() => handleStatusChange("draft")}
        />
        <KpiCard
          label="Matching Results"
          value={pagination?.total ?? posts.length}
          subtitle={
            pagination?.pages > 1
              ? `Page ${pagination.page} of ${pagination.pages}`
              : hasFilters
              ? "Filtered view"
              : "Showing all"
          }
          icon={Layers}
          iconBg="bg-[#299CDB]/10"
          iconColor="text-[#299CDB]"
        />
      </div>

      {/* ================= TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-[#E9EBEC] bg-white shadow-[0_1px_2px_rgba(56,65,74,0.08)]">
        {/* Filter Tabs & Search Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E9EBEC] p-4 lg:flex-row lg:items-center lg:justify-between lg:px-5">
          {/* Status Pill Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F3F3F9] p-1">
            {STATUS_TABS.map((tab) => {
              const active = status === tab.value;
              return (
                <button
                  key={tab.value || "all"}
                  type="button"
                  onClick={() => handleStatusChange(tab.value)}
                  className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                    active ? "bg-[#405189] text-white shadow-xs" : "text-[#495057] hover:bg-white/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQ(input.trim());
              setPage(1);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#878A99]" />
              <input
                className={`${inputClass} pl-9 pr-8`}
                placeholder="Search title or tag..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {input && (
                <button
                  type="button"
                  onClick={() => {
                    setInput("");
                    if (q) {
                      setQ("");
                      setPage(1);
                    }
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#878A99] transition hover:text-[#495057]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#405189] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#364574]"
            >
              Search
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E9EBEC] bg-white px-3 py-2 text-sm font-medium text-[#495057] transition hover:bg-[#F3F3F9]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </form>
        </div>

        {(error || togglePublish.error || toggleFeatured.error || remove.error) && (
          <div className="px-4 pt-4 lg:px-5">
            <ErrorBox error={error || togglePublish.error || toggleFeatured.error || remove.error} />
          </div>
        )}

        {/* Data Table */}
        <div className={`overflow-x-auto transition-opacity ${isFetching && !isPending ? "opacity-75" : "opacity-100"}`}>
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[#E9EBEC] bg-[#F3F3F9]/80 text-[11px] font-semibold uppercase tracking-wider text-[#878A99]">
              <tr>
                <th className="px-5 py-3.5">Post</th>
                <th className="px-4 py-3.5">Author</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Published</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EBEC]">
              {isPending &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-18 rounded-lg bg-[#F3F3F9]" />
                        <div className="space-y-2">
                          <div className="h-4 w-48 rounded bg-[#F3F3F9]" />
                          <div className="h-3 w-32 rounded bg-[#F3F3F9]" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-24 rounded bg-[#F3F3F9]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-6 w-20 rounded-full bg-[#F3F3F9]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-28 rounded bg-[#F3F3F9]" />
                    </td>
                    <td className="px-5 py-4">
                      <div className="ml-auto h-8 w-56 rounded-lg bg-[#F3F3F9]" />
                    </td>
                  </tr>
                ))}

              {!isPending && !posts.length && (
                <tr>
                  <td colSpan="5" className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3F3F9] text-[#405189]">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-base font-semibold text-[#495057]">No blog posts found</p>
                      <p className="mt-1 text-sm text-[#878A99]">
                        {hasFilters
                          ? "Try adjusting your search or status filter."
                          : "Get started by writing your first article."}
                      </p>
                      <div className="mt-4 flex gap-2">
                        {hasFilters && (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="cursor-pointer rounded-lg border border-[#E9EBEC] px-4 py-2 text-xs font-semibold text-[#495057] transition hover:bg-[#F3F3F9]"
                          >
                            Clear filters
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEdit("new")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0AB39C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#099885]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Create post</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}

              {posts.map((p) => {
                const isToggling = togglePublish.isPending && togglePublish.variables?._id === p._id;
                const isFeaturing = toggleFeatured.isPending && toggleFeatured.variables?._id === p._id;
                const isDeleting = remove.isPending && remove.variables?._id === p._id;

                return (
                  <tr key={p._id} className="transition-colors hover:bg-[#F3F3F9]/55">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        {p.coverImage?.url ? (
                          <img
                            src={p.coverImage.url}
                            alt={p.title}
                            className="h-12 w-18 shrink-0 rounded-lg border border-[#E9EBEC] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-18 shrink-0 items-center justify-center rounded-lg border border-[#E9EBEC] bg-[#F3F3F9] text-[#878A99]">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onEdit(p._id)}
                              className="max-w-xs cursor-pointer truncate text-left font-semibold text-[#495057] transition hover:text-[#405189] lg:max-w-sm"
                            >
                              {p.title}
                            </button>
                            {p.isFeatured && <Badge tone="amber">Featured</Badge>}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-mono text-[11px] text-[#878A99]">/blog/{p.slug}</span>
                            {p.isFeatured && !p.isPublished && (
                              <span className="text-[10px] font-medium text-[#B7791F]">· Publish to show</span>
                            )}
                            {p.tags?.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-[#405189]/8 px-1.5 py-0.5 text-[10px] font-medium text-[#405189]"
                              >
                                #{tag}
                              </span>
                            ))}
                            {p.tags?.length > 2 && (
                              <span className="text-[10px] text-[#878A99]">+{p.tags.length - 2}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-[#495057]">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium">
                        <User className="h-3.5 w-3.5 text-[#878A99]" />
                        {p.author || "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge tone={p.isPublished ? "green" : "gray"}>{p.isPublished ? "Published" : "Draft"}</Badge>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#878A99]">
                      {p.publishedAt ? (
                        <span className="inline-flex items-center gap-1.5 text-[#495057]">
                          <Calendar className="h-3.5 w-3.5 text-[#878A99]" />
                          {formatDateTime(p.publishedAt)}
                        </span>
                      ) : (
                        "Not published"
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.isPublished && (
                          <Link
                            to={`/blog/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View live post"
                            aria-label={`View ${p.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#299CDB]/10 text-[#299CDB] transition hover:bg-[#299CDB] hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => onEdit(p._id)}
                          title="Edit post"
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-[#405189]/10 px-2.5 text-xs font-semibold text-[#405189] transition hover:bg-[#405189] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          disabled={togglePublish.isPending}
                          onClick={() => togglePublish.mutate(p)}
                          title={p.isPublished ? "Move to draft" : "Publish post"}
                          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                            p.isPublished
                              ? "bg-slate-100 text-[#495057] hover:bg-slate-600 hover:text-white"
                              : "bg-[#0AB39C]/10 text-[#0AB39C] hover:bg-[#0AB39C] hover:text-white"
                          }`}
                        >
                          {isToggling ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : p.isPublished ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Globe className="h-3.5 w-3.5" />
                          )}
                          <span>{p.isPublished ? "Unpublish" : "Publish"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={toggleFeatured.isPending}
                          onClick={() => toggleFeatured.mutate(p)}
                          title={
                            p.isFeatured
                              ? "Remove from featured"
                              : p.isPublished
                              ? "Feature this post first on /blog"
                              : "Feature this post (must be published to show)"
                          }
                          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                            p.isFeatured
                              ? "bg-[#F7B84B] text-white hover:bg-[#e5a53a]"
                              : "bg-[#F7B84B]/15 text-[#B7791F] hover:bg-[#F7B84B] hover:text-white"
                          }`}
                        >
                          {isFeaturing ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Star className={`h-3.5 w-3.5 ${p.isFeatured ? "fill-current" : ""}`} />
                          )}
                          <span>{p.isFeatured ? "Unfeature" : "Feature"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={remove.isPending}
                          onClick={() => onDelete(p)}
                          title="Delete post"
                          aria-label={`Delete ${p.title}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-[#F06548]/10 text-[#F06548] transition hover:bg-[#F06548] hover:text-white disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="border-t border-[#E9EBEC] px-4 py-3 lg:px-5">
          <Pager pagination={pagination} page={page} setPage={setPage} noun="posts" />
        </div>
      </div>
    </div>
  );
};

const BlogForm = ({ id, onDone }) => {
  const isEdit = id !== "new";
  const queryClient = useQueryClient();

  const [form, setForm] = useState(emptyForm);
  const [contentTab, setContentTab] = useState("write");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const existing = useQuery({
    queryKey: ["admin", "blog", "one", id],
    queryFn: () => adminBlogApi.get(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing.data?.post) setForm(toForm(existing.data.post));
  }, [existing.data]);

  const save = useMutation({
    mutationFn: (body) => (isEdit ? adminBlogApi.update(id, body) : adminBlogApi.create(body)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "blog"] });
      queryClient.invalidateQueries({ queryKey: ["blog"] });
      queryClient.invalidateQueries({ queryKey: ["blog-post"] });
      onDone();
    },
  });

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const uploadCoverFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { images } = await uploadApi.images([file], "blog");
      setForm((f) => ({ ...f, coverImage: { url: images[0].url, publicId: images[0].publicId } }));
    } catch (err) {
      setUploadError(err);
    } finally {
      setUploading(false);
    }
  };

  const onCoverChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    uploadCoverFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      uploadCoverFile(file);
    }
  };

  const removeCover = () => setForm((f) => ({ ...f, coverImage: { url: "", publicId: "" } }));

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  const wordCount = useMemo(
    () => form.content.trim().split(/\s+/).filter(Boolean).length,
    [form.content]
  );
  const readTime = wordCount ? Math.max(1, Math.round(wordCount / 200)) : 0;
  const parsedTags = useMemo(
    () =>
      form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.tags]
  );

  if (isEdit && existing.isPending) {
    return (
      <div className="space-y-5">
        <div className="h-20 animate-pulse rounded-xl border border-[#E9EBEC] bg-white" />
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-120 animate-pulse rounded-xl border border-[#E9EBEC] bg-white lg:col-span-8" />
          <div className="space-y-5 lg:col-span-4">
            <div className="h-44 animate-pulse rounded-xl border border-[#E9EBEC] bg-white" />
            <div className="h-60 animate-pulse rounded-xl border border-[#E9EBEC] bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (isEdit && existing.error) return <ErrorBox error={existing.error} />;

  const postMeta = existing.data?.post;
  const previewSlug = form.slug.trim() || postMeta?.slug;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {/* ================= ACTION HEADER ================= */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E9EBEC] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(56,65,74,0.08)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onDone}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#405189] transition hover:text-[#0AB39C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to blog posts</span>
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-[#495057] sm:text-2xl">
              {isEdit ? "Edit Post" : "Create New Post"}
            </h1>
            <Badge tone={form.isPublished ? "green" : "gray"}>
              {form.isPublished ? "Published" : "Draft"}
            </Badge>
            {form.isFeatured && <Badge tone="amber">Featured</Badge>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isEdit && postMeta?.isPublished && previewSlug && (
            <Link
              to={`/blog/${previewSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9EBEC] bg-white px-3.5 py-2 text-sm font-semibold text-[#405189] transition hover:bg-[#F3F3F9]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>View live</span>
            </Link>
          )}
          <button
            type="button"
            onClick={onDone}
            className="cursor-pointer rounded-lg border border-[#E9EBEC] bg-white px-4 py-2 text-sm font-semibold text-[#495057] transition hover:bg-[#F3F3F9]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={save.isPending || uploading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0AB39C] px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{save.isPending ? "Saving..." : isEdit ? "Save changes" : "Create post"}</span>
          </button>
        </div>
      </div>

      <ErrorBox error={save.error} />

      {/* ================= 12-COLUMN EDITORIAL LAYOUT ================= */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: MAIN CONTENT EDITOR */}
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-[#E9EBEC] bg-white shadow-[0_1px_2px_rgba(56,65,74,0.08)]">
            <div className="flex items-center justify-between border-b border-[#E9EBEC] bg-[#F3F3F9]/55 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#405189]/10 text-[#405189]">
                  <FileText className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-semibold text-[#495057]">Article Details</h2>
              </div>
              <span className="text-xs font-medium text-[#878A99]">
                {wordCount} words{readTime > 0 ? ` · ~${readTime} min read` : ""}
              </span>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <Field label="Title">
                <input
                  className={`${inputClass} text-base font-medium`}
                  placeholder="e.g. 5 Reasons to Choose Pure Raw Cow Milk"
                  value={form.title}
                  onChange={set("title")}
                  required
                />
              </Field>

              <Field
                label="Slug (optional)"
                hint="Leave empty to auto-generate from the title."
              >
                <div className="flex overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-[#405189] focus-within:ring-2 focus-within:ring-[#405189]/15">
                  <span className="flex shrink-0 items-center border-r border-slate-200 bg-[#F3F3F9] px-3 font-mono text-xs text-[#878A99]">
                    /blog/
                  </span>
                  <input
                    className="w-full px-3 py-2 font-mono text-sm text-[#495057] outline-none placeholder:text-slate-400"
                    placeholder="benefits-of-fresh-milk"
                    value={form.slug}
                    onChange={set("slug")}
                  />
                </div>
              </Field>

              <Field
                label="Short excerpt"
                hint={`${form.excerpt.length}/300 characters. Displayed on blog listing cards.`}
              >
                <textarea
                  className={inputClass}
                  rows={2}
                  maxLength={300}
                  placeholder="Write a concise summary that encourages readers to click..."
                  value={form.excerpt}
                  onChange={set("excerpt")}
                />
              </Field>

              {/* Content Write / Preview Switcher */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-medium text-slate-700">Content</label>

                  <div className="inline-flex items-center gap-1 rounded-lg bg-[#F3F3F9] p-0.5">
                    <button
                      type="button"
                      onClick={() => setContentTab("write")}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                        contentTab === "write" ? "bg-white text-[#405189] shadow-xs" : "text-[#878A99] hover:text-[#495057]"
                      }`}
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setContentTab("preview")}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                        contentTab === "preview" ? "bg-white text-[#405189] shadow-xs" : "text-[#878A99] hover:text-[#495057]"
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {contentTab === "write" ? (
                  <>
                    <textarea
                      className={`${inputClass} min-h-95 font-mono text-[13.5px] leading-relaxed`}
                      rows={16}
                      placeholder={"## Why Fresh Milk Matters\n\nWrite your paragraph here...\n\n- Naturally rich in calcium\n- Zero preservatives"}
                      value={form.content}
                      onChange={set("content")}
                      required
                    />
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#878A99]">
                      <span className="rounded bg-[#F3F3F9] px-2 py-0.5 font-mono text-[#495057]">## Heading</span>
                      <span className="rounded bg-[#F3F3F9] px-2 py-0.5 font-mono text-[#495057]">### Subheading</span>
                      <span className="rounded bg-[#F3F3F9] px-2 py-0.5 font-mono text-[#495057]">- Bullet item</span>
                      <span>Leave a blank line between paragraphs.</span>
                    </div>
                  </>
                ) : (
                  <div className="min-h-95 rounded-lg border border-[#E9EBEC] bg-[#FCFCFD] p-5 sm:p-6">
                    {renderPreviewContent(form.content)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PUBLISHING, COVER IMAGE & METADATA */}
        <div className="space-y-6 lg:col-span-4">
          {/* Publishing Card */}
          <div className="overflow-hidden rounded-xl border border-[#E9EBEC] bg-white shadow-[0_1px_2px_rgba(56,65,74,0.08)]">
            <div className="flex items-center gap-2.5 border-b border-[#E9EBEC] bg-[#F3F3F9]/55 px-5 py-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0AB39C]/10 text-[#0AB39C]">
                <Globe className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-[#495057]">Publishing</h2>
            </div>

            <div className="space-y-3.5 p-5">
              {/* Publish Toggle */}
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E9EBEC] bg-[#F3F3F9]/45 p-3.5 transition hover:border-[#0AB39C]/40">
                <div>
                  <p className="text-sm font-semibold text-[#495057]">Publish post</p>
                  <p className="text-xs text-[#878A99]">
                    {form.isPublished ? "Visible to all website visitors" : "Saved privately as a draft"}
                  </p>
                </div>

                <span className="relative inline-flex shrink-0 items-center">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-[#0AB39C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#0AB39C]/40" />
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-5" />
                </span>
              </label>

              {/* Featured Toggle */}
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-[#E9EBEC] bg-[#F3F3F9]/45 p-3.5 transition hover:border-[#F7B84B]/60">
                <div className="pr-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-[#495057]">
                    <Star
                      className={`h-3.5 w-3.5 ${
                        form.isFeatured ? "fill-[#F7B84B] text-[#F7B84B]" : "text-[#878A99]"
                      }`}
                    />
                    <span>Featured post</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#878A99]">
                    Shown first as a big card on the blog page. Only one post can be featured; choosing this removes it from the previous one. It must be published to show.
                  </p>
                </div>

                <span className="relative mt-0.5 inline-flex shrink-0 items-center">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-[#F7B84B] peer-focus-visible:ring-2 peer-focus-visible:ring-[#F7B84B]/40" />
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-5" />
                </span>
              </label>

              {form.isFeatured && !form.isPublished && (
                <p className="rounded-lg border border-[#F7B84B]/40 bg-[#F7B84B]/10 px-3 py-2 text-xs font-medium text-[#9C6A10]">
                  Turn on <strong>Publish post</strong> so this featured story appears on <span className="font-mono">/blog</span>.
                </p>
              )}

              {isEdit && postMeta?.publishedAt && (
                <div className="flex items-center justify-between pt-0.5 text-xs text-[#878A99]">
                  <span>First published</span>
                  <span className="font-medium text-[#495057]">{formatDateTime(postMeta.publishedAt)}</span>
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={save.isPending || uploading}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0AB39C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099885] disabled:opacity-60"
                >
                  {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>{save.isPending ? "Saving..." : isEdit ? "Save" : "Create"}</span>
                </button>
                <button
                  type="button"
                  onClick={onDone}
                  className="cursor-pointer rounded-lg border border-[#E9EBEC] px-4 py-2.5 text-sm font-semibold text-[#495057] transition hover:bg-[#F3F3F9]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>

          {/* Cover Image Card */}
          <div className="overflow-hidden rounded-xl border border-[#E9EBEC] bg-white shadow-[0_1px_2px_rgba(56,65,74,0.08)]">
            <div className="flex items-center gap-2.5 border-b border-[#E9EBEC] bg-[#F3F3F9]/55 px-5 py-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#299CDB]/10 text-[#299CDB]">
                <ImageIcon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-[#495057]">Cover Image</h2>
            </div>

            <div className="space-y-3 p-5">
              {form.coverImage.url ? (
                <div className="space-y-3">
                  <div className="relative overflow-hidden rounded-lg border border-[#E9EBEC] bg-[#F3F3F9]">
                    <img
                      src={form.coverImage.url}
                      alt="Cover preview"
                      className="aspect-video w-full object-cover"
                    />
                    {uploading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-[1px]">
                        <Loader2 className="h-6 w-6 animate-spin text-[#405189]" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E9EBEC] bg-[#F3F3F9]/70 px-3 py-2 text-xs font-semibold text-[#405189] transition hover:bg-[#405189] hover:text-white">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Replace image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={onCoverChange}
                        disabled={uploading}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={removeCover}
                      disabled={uploading}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#F06548]/10 px-3 py-2 text-xs font-semibold text-[#F06548] transition hover:bg-[#F06548] hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition ${
                    isDragging
                      ? "border-[#0AB39C] bg-[#0AB39C]/5"
                      : "border-[#CED4DA] bg-[#F3F3F9]/50 hover:border-[#405189]/50 hover:bg-[#F3F3F9]"
                  }`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#405189] shadow-xs">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#495057]">
                    {uploading ? "Uploading cover..." : "Click to upload or drag & drop"}
                  </p>
                  <p className="mt-1 text-xs text-[#878A99]">Recommended wide ratio (16:9)</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onCoverChange}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              )}

              {uploadError && (
                <p className="rounded-lg bg-[#F06548]/10 px-3 py-2 text-xs font-medium text-[#F06548]">
                  {getErrorMessage(uploadError)}
                </p>
              )}
            </div>
          </div>

          {/* Author & Tags Card */}
          <div className="overflow-hidden rounded-xl border border-[#E9EBEC] bg-white shadow-[0_1px_2px_rgba(56,65,74,0.08)]">
            <div className="flex items-center gap-2.5 border-b border-[#E9EBEC] bg-[#F3F3F9]/55 px-5 py-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
                <Tag className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-[#495057]">Author &amp; Tags</h2>
            </div>

            <div className="space-y-4 p-5">
              <Field label="Author">
                <input className={inputClass} value={form.author} onChange={set("author")} />
              </Field>

              <Field label="Tags" hint="Separate tags with commas.">
                <input
                  className={inputClass}
                  placeholder="milk, health, farm"
                  value={form.tags}
                  onChange={set("tags")}
                />
              </Field>

              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedTags.map((tag, i) => (
                    <span
                      key={`${tag}-${i}`}
                      className="rounded-md bg-[#405189]/10 px-2.5 py-1 text-xs font-medium text-[#405189]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

// One admin page: the post list, and the form (new / edit) shown in place of the list
const AdminBlog = () => {
  const [editing, setEditing] = useState(null); // null = list, "new" = new post, otherwise a post id

  return editing ? (
    <BlogForm key={editing} id={editing} onDone={() => setEditing(null)} />
  ) : (
    <BlogTable onEdit={setEditing} />
  );
};

export default AdminBlog;