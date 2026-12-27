import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalItems,
  pageSize = 8,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="px-5 py-3 border-t border-[#E2E8E5] bg-[#F7F9FA]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#718096]">
      <p className="tabular-nums">
        Showing <span className="font-semibold text-[#253342]">{start}</span>–
        <span className="font-semibold text-[#253342]">{end}</span> of{' '}
        <span className="font-semibold text-[#253342]">{totalItems}</span> records
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8E5] bg-white text-[#253342] disabled:opacity-40 hover:bg-[#EAF5F1] transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <span className="px-2.5 py-1 font-medium text-[#253342] tabular-nums">
          Page {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8E5] bg-white text-[#253342] disabled:opacity-40 hover:bg-[#EAF5F1] transition-colors"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
