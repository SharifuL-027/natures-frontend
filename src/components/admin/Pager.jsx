const Pager = ({ pagination, page, setPage, noun = "items" }) => {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">
        Page {pagination.page} of {pagination.pages} ({pagination.total} {noun})
      </span>
      <div className="space-x-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="rounded border bg-white px-3 py-1 disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pagination.pages}
          onClick={() => setPage((p) => p + 1)}
          className="rounded border bg-white px-3 py-1 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pager;