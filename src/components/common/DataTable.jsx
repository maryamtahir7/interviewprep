"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmptyState } from "./States";
import { cn } from "@/lib/utils";

/**
 * Table with built-in pagination.
 * columns: [{ key, header, render?: (row) => node, align?: "right", className? }]
 * toolbar: search / filter controls rendered above the table.
 */
export function DataTable({ columns, rows, rowKey = "id", pageSize = 8, toolbar, caption, emptyTitle = "Nothing to show", emptyDescription = "Try a different search or filter.", emptyAction }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));

  // Jump back when filtering shrinks the list below the current page.
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const visible = rows.slice(start, start + pageSize);

  return (
    <div className="rounded-2xl border bg-card shadow-soft">
      {toolbar && <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:flex-wrap sm:items-center">{toolbar}</div>}
      {rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} className="m-4 border-0 bg-transparent" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              {caption && <caption className="sr-only">{caption}</caption>}
              <thead>
                <tr className="border-b bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  {columns.map((column) => (
                    <th key={column.key} scope="col" className={cn("px-4 py-3 font-semibold", column.align === "right" && "text-right")}>
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row[rowKey]} className="border-b last:border-0 transition-colors hover:bg-muted/40">
                    {columns.map((column) => (
                      <td key={column.key} className={cn("px-4 py-3 align-middle text-foreground", column.align === "right" && "text-right", column.className)}>
                        {column.render ? column.render(row) : row[column.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground sm:flex-row">
            <p>
              Showing <span className="font-semibold text-foreground">{start + 1}–{start + visible.length}</span> of{" "}
              <span className="font-semibold text-foreground">{rows.length}</span>
            </p>
            <nav className="flex items-center gap-1" aria-label="Pagination">
              <PageButton label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>
                <ChevronLeft className="size-4" />
              </PageButton>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => (
                <PageButton key={number} label={`Page ${number}`} active={number === current} onClick={() => setPage(number)}>
                  {number}
                </PageButton>
              ))}
              <PageButton label="Next page" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
                <ChevronRight className="size-4" />
              </PageButton>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}

function PageButton({ label, active = false, disabled = false, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}
