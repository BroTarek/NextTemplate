import React from "react";
import Link from "next/link";

export default function NotFound(): React.JSX.Element {
  return (
    <main className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6">
        {/* Visual 404 Header */}
        <div className="relative inline-flex items-center justify-center">
          <span className="text-8xl md:text-9xl font-black text-gray-200 dark:text-zinc-800 tracking-tighter select-none">
            404
          </span>
          <div className="absolute px-3 py-1 rounded-full bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-xs font-semibold uppercase tracking-wider">
            Page Not Found
          </div>
        </div>

        {/* Heading & Description */}
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-zinc-100">
            Lost in the digital space?
          </h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-zinc-400">
            Sorry, we couldn’t find the page you’re looking for. It might have been moved, deleted, or never existed.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900 shadow-sm text-center"
          >
            Back to Homepage
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-200 font-medium text-sm transition-colors text-center"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
