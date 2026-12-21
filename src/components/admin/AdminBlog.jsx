import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
});

// Form state -> API body
const toPayload = (f) => ({
  title: f.title.trim(),
  ...(f.slug.trim() && { slug: f.slug.trim() }),
  excerpt: f.excerpt.trim(),
  content: f.content.trim(),
  coverImage: f.coverImage,
  ...(f.author.trim() && { author: f.author.trim() }),
  tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
  isPublished: f.isPublished,
});

const BlogTable = ({ onEdit }) => {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = { page, limit: 10, ...(q && { q }), ...(status && { status }) };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "blog", params],
    queryFn: () => adminBlogApi.list(params),
    placeholderData: keepPreviousData,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "blog"] });

  const togglePublish = useMutation({
    mutationFn: (p) => adminBlogApi.update(p._id, { isPublished: !p.isPublished }),
    onSuccess: refresh,
  });
  const remove = useMutation({ mutationFn: (p) => adminBlogApi.remove(p._id), onSuccess: refresh });

  const onDelete = (p) => {
    if (window.confirm(`Delete "${p.title}"? This cannot be undone.`)) remove.mutate(p);
  };

  const posts = data?.posts || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Blog</h1>
        <button type="button" onClick={() => onEdit("new")} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800">
          + New post
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQ(input.trim());
          setPage(1);
        }}
        className="flex flex-wrap gap-2"
      >
        <input className={`${inputClass} max-w-xs`} placeholder="Search by title or tag" value={input} onChange={(e) => setInput(e.target.value)} />
        <select
          className={`${inputClass} max-w-40`}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white">Search</button>
      </form>

      <ErrorBox error={error || togglePublish.error || remove.error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-170 text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Post</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
            )}
            {!isPending && !posts.length && (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-500">No posts found</td></tr>
            )}
            {posts.map((p) => (
              <tr key={p._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {p.coverImage?.url ? (
                      <img src={p.coverImage.url} alt="" className="h-10 w-14 rounded object-cover" />
                    ) : (
                      <div className="h-10 w-14 rounded bg-slate-100" />
                    )}
                    <div>
                      <p className="font-medium">{p.title}</p>
                      <p className="text-xs text-slate-500">/blog/{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={p.isPublished ? "green" : "gray"}>{p.isPublished ? "Published" : "Draft"}</Badge>
                </td>
                <td className="px-4 py-3">{p.publishedAt ? formatDateTime(p.publishedAt) : "-"}</td>
                <td className="space-x-3 px-4 py-3 text-right">
                  {p.isPublished && (
                    <Link to={`/blog/${p.slug}`} target="_blank" className="font-medium text-slate-600 hover:underline">
                      View
                    </Link>
                  )}
                  <button type="button" onClick={() => onEdit(p._id)} className="font-medium text-green-700 hover:underline">
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={togglePublish.isPending}
                    onClick={() => togglePublish.mutate(p)}
                    className="font-medium text-slate-600 hover:underline disabled:opacity-50"
                  >
                    {p.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    disabled={remove.isPending}
                    onClick={() => onDelete(p)}
                    className="font-medium text-red-600 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager pagination={data?.pagination} page={page} setPage={setPage} noun="posts" />
    </div>
  );
};


const BlogForm = ({ id, onDone }) => {
  const isEdit = id !== "new";
  const queryClient = useQueryClient();

  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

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

  const onCoverChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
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

  const removeCover = () => setForm((f) => ({ ...f, coverImage: { url: "", publicId: "" } }));

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  if (isEdit && existing.isPending) return <p className="py-10 text-center text-slate-500">Loading...</p>;
  if (isEdit && existing.error) return <ErrorBox error={existing.error} />;

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{isEdit ? "Edit post" : "New post"}</h1>
        <button type="button" onClick={onDone} className="text-sm font-medium text-slate-600 hover:underline">
          Back to posts
        </button>
      </div>

      <ErrorBox error={save.error} />

      <div className="space-y-4 rounded-xl border bg-white p-5">
        <Field label="Title">
          <input className={inputClass} value={form.title} onChange={set("title")} required />
        </Field>

        <Field label="Slug (optional)" hint="Used in the link, e.g. /blog/benefits-of-fresh-milk. Leave empty to create it from the title.">
          <input className={inputClass} value={form.slug} onChange={set("slug")} />
        </Field>

        <Field label="Short excerpt" hint={`${form.excerpt.length}/300. Shown on the blog cards.`}>
          <textarea className={inputClass} rows={2} maxLength={300} value={form.excerpt} onChange={set("excerpt")} />
        </Field>

        <Field
          label="Content"
          hint='Leave a blank line between paragraphs. Start a line with "## " for a heading, "### " for a small heading, "- " for a bullet list.'
        >
          <textarea className={`${inputClass} font-mono`} rows={16} value={form.content} onChange={set("content")} required />
        </Field>
      </div>

      <div className="space-y-4 rounded-xl border bg-white p-5">
        <p className="text-sm font-medium text-slate-700">Cover image</p>
        {form.coverImage.url ? (
          <div className="space-y-2">
            <img src={form.coverImage.url} alt="Cover" className="aspect-video w-full max-w-md rounded-lg border object-cover" />
            <button type="button" onClick={removeCover} className="text-sm font-medium text-red-600 hover:underline">
              Remove image
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No cover image yet. A wide image (16:9) looks best.</p>
        )}

        <div>
          <input type="file" accept="image/*" onChange={onCoverChange} disabled={uploading} className="block text-sm" />
          {uploading && <p className="mt-1 text-xs text-slate-500">Uploading...</p>}
          {uploadError && <p className="mt-1 text-xs text-red-600">{getErrorMessage(uploadError)}</p>}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Author">
            <input className={inputClass} value={form.author} onChange={set("author")} />
          </Field>
          <Field label="Tags" hint="Separate with commas">
            <input className={inputClass} placeholder="milk, health" value={form.tags} onChange={set("tags")} />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            className="h-4 w-4 accent-green-700"
          />
          <span className="font-medium text-slate-700">Published (visible on the website)</span>
        </label>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={save.isPending || uploading}
          className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
        >
          {save.isPending ? "Saving..." : isEdit ? "Save changes" : "Create post"}
        </button>
        <button type="button" onClick={onDone} className="rounded-lg border px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>
  );
};

// One admin page: the post list, and the form (new / edit) shown in place of the list
const AdminBlog = () => {
  const [editing, setEditing] = useState(null); // null = list, "new" = new post, otherwise a post id

  return editing ? <BlogForm key={editing} id={editing} onDone={() => setEditing(null)} /> : <BlogTable onEdit={setEditing} />;
};

export default AdminBlog;