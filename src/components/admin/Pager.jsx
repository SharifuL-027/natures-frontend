import { ChevronLeft, ChevronRight } from "lucide-react";

const Pager = ({ pagination, page, setPage, noun = "items" }) => {
  if (!pagination || pagination.pages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white px-5 py-3.5 text-sm shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
      <p className="text-xs sm:text-[13px] font-medium text-slate-500">
        Showing page{" "}
        <span className="font-bold text-[#495057]">{pagination.page}</span> of{" "}
        <span className="font-bold text-[#495057]">{pagination.pages}</span>{" "}
        <span className="text-slate-400">
          ({pagination.total} {noun})
        </span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-[#405189] hover:bg-[#405189] hover:text-white disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>

        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#405189] px-2.5 text-xs font-bold text-white shadow-2xs">
          {pagination.page}
        </span>

        <button
          type="button"
          disabled={page >= pagination.pages}
          onClick={() => setPage((p) => p + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-[#405189] hover:bg-[#405189] hover:text-white disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pager;