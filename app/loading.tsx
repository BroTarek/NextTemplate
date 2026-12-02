import React from "react";

export default function Loading(): React.JSX.Element {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="min-h-[70vh] w-full p-6 md:p-10 flex flex-col gap-6 max-w-7xl mx-auto animate-pulse"
    >
      {/* Top Bar Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-200 dark:border-zinc-800">
        <div className="space-y-2">
          <div className="h-8 w-48 sm:w-64 bg-gray-200 dark:bg-zinc-800 rounded-lg" />
          <div className="h-4 w-72 sm:w-96 bg-gray-100 dark:bg-zinc-850 rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-10 w-24 bg-gray-200 dark:bg-zinc-800 rounded-lg" />
          <div className="h-10 w-32 bg-gray-200 dark:bg-zinc-800 rounded-lg" />
        </div>
      </div>

      {/* Metrics / Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col gap-3 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-20 bg-gray-200 dark:bg-zinc-800 rounded" />
              <div className="h-6 w-6 bg-gray-100 dark:bg-zinc-800 rounded-full" />
            </div>
            <div className="h-7 w-28 bg-gray-300 dark:bg-zinc-700 rounded-md" />
            <div className="h-3 w-36 bg-gray-100 dark:bg-zinc-800 rounded" />
          </div>
        ))}
      </div>

      {/* Main Content Area / Table Skeleton */}
      <div className="p-6 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col gap-4 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-zinc-800">
          <div className="h-6 w-40 bg-gray-200 dark:bg-zinc-800 rounded" />
          <div className="h-9 w-60 bg-gray-100 dark:bg-zinc-800 rounded-lg" />
        </div>

        {/* Rows */}
        <div className="space-y-3 pt-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-12 w-full bg-gray-100 dark:bg-zinc-800/60 rounded-lg flex items-center px-4 gap-4"
            >
              <div className="h-4 w-12 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="h-4 w-1/4 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="h-4 w-16 bg-gray-200 dark:bg-zinc-700 rounded ml-auto" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
