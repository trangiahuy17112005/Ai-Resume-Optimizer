import type { ReactElement } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "../ui/Button";
import type { Pagination } from "../../services/admin";

interface AdminPaginationProps {
  pagination: Pagination;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function AdminPagination({
  pagination,
  onPageChange,
  disabled = false,
}: AdminPaginationProps): ReactElement {
  const { page, totalPages, total } = pagination;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
      <span className="text-xs text-[var(--ink-muted)] tabular">
        Page {page} of {totalPages} · {total} total
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
}
