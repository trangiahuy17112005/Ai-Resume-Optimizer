import type { ReactElement } from "react";
import { ArrowUpDown, ChevronDown, Search, X } from "lucide-react";

import type {
  ResumeFormatFilter,
  ResumeSortOption,
} from "../../services/resume";

interface ResumeFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  formatFilter: ResumeFormatFilter;
  onFormatChange: (format: ResumeFormatFilter) => void;
  sortBy: ResumeSortOption;
  onSortChange: (sort: ResumeSortOption) => void;
}

const formats: { value: ResumeFormatFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pdf", label: "PDF" },
  { value: "docx", label: "DOCX" },
];

const sortOptions: { value: ResumeSortOption; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "title", label: "Title (A-Z)" },
];

export function ResumeFilterBar({
  searchQuery,
  onSearchChange,
  formatFilter,
  onFormatChange,
  sortBy,
  onSortChange,
}: ResumeFilterBarProps): ReactElement {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
      <label className="relative min-w-0 flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
          aria-hidden="true"
        />
        <input
          type="text"
          autoComplete="off"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search resumes by title..."
          aria-label="Search resumes"
          className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear resume search"
            onClick={() => onSearchChange("")}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
          >
            <X size={14} />
          </button>
        )}
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <div
          role="group"
          aria-label="Filter resumes by file format"
          className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
        >
          {formats.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={formatFilter === value}
              onClick={() => onFormatChange(value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                formatFilter === value
                  ? "bg-blue-600 text-white shadow-sm hover:bg-blue-700"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--ink-muted)]">
          <ArrowUpDown size={15} aria-hidden="true" />
          <span>Sort:</span>
          <span className="relative flex items-center">
            <select
              aria-label="Sort resumes"
              value={sortBy}
              onChange={(event) => {
                const selected = sortOptions.find(
                  (option) => option.value === event.target.value
                );
                if (selected) onSortChange(selected.value);
              }}
              className="cursor-pointer appearance-none bg-transparent pr-5 text-xs font-semibold text-[var(--ink)] focus-visible:outline-none"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-0 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
          </span>
        </label>
      </div>
    </div>
  );
}
