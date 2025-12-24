import React, { useMemo } from "react";
import { twMerge } from "tailwind-merge";

type PaginationToken = number | "ellipsis";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function range(start: number, end: number) {
  const res: number[] = [];
  for (let i = start; i <= end; i++) res.push(i);
  return res;
}

function buildPaginationRange({
  page,
  totalPages,
  siblingCount,
  boundaryCount,
}: {
  page: number;
  totalPages: number;
  siblingCount: number;
  boundaryCount: number;
}): PaginationToken[] {
  const safeTotal = Math.max(1, totalPages);
  const safePage = clamp(page, 1, safeTotal);

  const startPages = range(1, Math.min(boundaryCount, safeTotal));
  const endPages = range(
    Math.max(safeTotal - boundaryCount + 1, boundaryCount + 1),
    safeTotal
  );

  const siblingsStart = Math.max(
    Math.min(
      safePage - siblingCount,
      safeTotal - boundaryCount - siblingCount * 2 - 1
    ),
    boundaryCount + 2
  );

  const siblingsEnd = Math.min(
    Math.max(safePage + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : safeTotal - 1
  );

  const tokens: PaginationToken[] = [];

  tokens.push(...startPages);

  if (siblingsStart > boundaryCount + 2) {
    tokens.push("ellipsis");
  } else if (boundaryCount + 1 < safeTotal - boundaryCount) {
    tokens.push(boundaryCount + 1);
  }

  tokens.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < safeTotal - boundaryCount - 1) {
    tokens.push("ellipsis");
  } else if (safeTotal - boundaryCount > boundaryCount) {
    tokens.push(safeTotal - boundaryCount);
  }

  tokens.push(...endPages);

  // de-dupe while keeping order (can happen for small totalPages)
  const seen = new Set<string>();
  return tokens.filter((t) => {
    const key = String(t);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export type PaginationProps = {
  /** 1-based page number for UI */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
  disabled?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  showSummary?: boolean;
  totalElements?: number;
  pageSize?: number;
};

export default function Pagination({
  page,
  totalPages,
  onChange,
  className,
  disabled,
  siblingCount = 1,
  boundaryCount = 1,
  showSummary,
  totalElements,
  pageSize,
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages || 1);
  const safePage = clamp(page || 1, 1, safeTotal);

  const tokens = useMemo(
    () =>
      buildPaginationRange({
        page: safePage,
        totalPages: safeTotal,
        siblingCount,
        boundaryCount,
      }),
    [safePage, safeTotal, siblingCount, boundaryCount]
  );

  if (!Number.isFinite(totalPages) || safeTotal <= 1) return null;

  const canPrev = safePage > 1 && !disabled;
  const canNext = safePage < safeTotal && !disabled;

  const from =
    typeof totalElements === "number" && typeof pageSize === "number"
      ? Math.min(totalElements, (safePage - 1) * pageSize + 1)
      : null;
  const to =
    typeof totalElements === "number" && typeof pageSize === "number"
      ? Math.min(totalElements, safePage * pageSize)
      : null;

  return (
    <div className={twMerge("mbp_pagination text-center", className)}>
      <ul className="page_navigation">
        <li className={twMerge("page-item", !canPrev && "disabled")}>
          <button
            type="button"
            className="page-link"
            onClick={() => onChange(safePage - 1)}
            disabled={!canPrev}
            aria-label="Previous page"
          >
            <span className="fas fa-angle-left" />
          </button>
        </li>

        {tokens.map((token, idx) => {
          if (token === "ellipsis") {
            return (
              <li key={`e-${idx}`} className="page-item disabled">
                <span className="page-link" aria-hidden="true">
                  ...
                </span>
              </li>
            );
          }

          const isActive = token === safePage;
          return (
            <li
              key={token}
              className={twMerge("page-item", isActive && "active")}
              aria-current={isActive ? "page" : undefined}
            >
              <button
                type="button"
                className="page-link"
                onClick={() => onChange(token)}
                disabled={disabled || isActive}
                aria-label={
                  isActive ? `Page ${token}, current page` : `Page ${token}`
                }
              >
                {token}{" "}
                {isActive ? <span className="sr-only">(current)</span> : null}
              </button>
            </li>
          );
        })}

        <li className={twMerge("page-item", !canNext && "disabled")}>
          <button
            type="button"
            className="page-link"
            onClick={() => onChange(safePage + 1)}
            disabled={!canNext}
            aria-label="Next page"
          >
            <span className="fas fa-angle-right" />
          </button>
        </li>
      </ul>

      {showSummary &&
      typeof totalElements === "number" &&
      typeof pageSize === "number" &&
      from !== null &&
      to !== null ? (
        <p className="mt10 mb-0 pagination_page_count text-center">
          {from} – {to} of {totalElements}
        </p>
      ) : null}
    </div>
  );
}
