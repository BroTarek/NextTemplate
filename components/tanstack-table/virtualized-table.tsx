"use client";

import { useEffect, useRef, useState } from "react";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";

interface VirtualizedTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  /** Fixed row height in px (variable heights: use measureElement, see below) */
  rowHeight?: number;
  /** Visible viewport height */
  height?: number;
  /** Called when the user scrolls near the end (infinite loading) */
  onEndReached?: () => void;
  ariaLabel: string;
}

/**
 * Table virtualization (TanStack Virtual)
 * =======================================
 *
 * Rendering 10,000 rows = 10,000 × columns DOM nodes: slow first paint,
 * janky scrolling, high memory. Virtualization renders only the ~20 rows
 * inside the viewport (+ a small overscan) and fakes the total height with
 * padding, so the scrollbar still behaves as if every row existed.
 *
 *   10,000 rows × 5 cols: ~50,000 DOM nodes → ~150 DOM nodes
 *
 * Trade-offs: Ctrl+F only finds rendered rows; screen readers need
 * aria-rowcount/aria-rowindex (set below) to announce the real position.
 * Use pagination instead when users need to jump to "page 37".
 */
export function VirtualizedTable<TData>({
  data,
  columns,
  rowHeight = 44,
  height = 560,
  onEndReached,
  ariaLabel,
}: VirtualizedTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const { rows } = table.getRowModel();
  const scrollRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  });

  const items = virtualizer.getVirtualItems();
  const last = items.at(-1);
  const lastIndex = last?.index ?? -1;

  // Near the bottom → ask for more (an effect, not during render).
  useEffect(() => {
    if (onEndReached && lastIndex >= 0 && lastIndex >= rows.length - 5) onEndReached();
  }, [lastIndex, rows.length, onEndReached]);

  const paddingTop = items[0]?.start ?? 0;
  const paddingBottom = virtualizer.getTotalSize() - (last?.end ?? 0);

  return (
    <div ref={scrollRef} style={{ height }} className="overflow-auto rounded-xl border" tabIndex={0} aria-label={ariaLabel}>
      <table className="w-full border-collapse text-sm" aria-rowcount={rows.length + 1}>
        <thead className="sticky top-0 z-10 bg-muted">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} aria-rowindex={1}>
              {hg.headers.map((h) => (
                <th
                  key={h.id}
                  className="px-4 py-3 text-start font-semibold"
                  aria-sort={h.column.getIsSorted() === "asc" ? "ascending" : h.column.getIsSorted() === "desc" ? "descending" : undefined}
                >
                  <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </button>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {paddingTop > 0 && <tr aria-hidden="true"><td style={{ height: paddingTop }} /></tr>}
          {items.map((virtualRow) => {
            const row = rows[virtualRow.index];
            if (!row) return null;
            return (
              <tr
                key={row.id}
                aria-rowindex={virtualRow.index + 2}
                style={{ height: rowHeight }}
                className="border-b last:border-0 hover:bg-muted/50"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="whitespace-nowrap px-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
          {paddingBottom > 0 && <tr aria-hidden="true"><td style={{ height: paddingBottom }} /></tr>}
        </tbody>
      </table>
    </div>
  );
}
