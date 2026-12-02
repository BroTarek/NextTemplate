"use client";
/**
 * Lazy-loaded heavy components (next/dynamic)
 * ===========================================
 *
 * The PDF viewer, markdown editor (860 lines), video player (790 lines) and
 * calendar are big and rarely needed on first paint. Importing them directly
 * puts all of that JavaScript into the page's initial bundle, even for users
 * who never open them.
 *
 * next/dynamic splits each into its own chunk, downloaded only when the
 * component actually renders. `loading` shows a same-size skeleton (no layout
 * shift). `ssr: false` skips server rendering for browser-only widgets
 * (canvas, media APIs, window/document access) and is only allowed inside a
 * client component, hence this file.
 *
 * Import from here, not from components/components/custom/*:
 *   import { LazyMarkdownEditor } from "@/components/lazy";
 *
 * Prefetch on intent for instant opening:
 *   <button onMouseEnter={() => preloadMarkdownEditor()}>Edit</button>
 */
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const BlockSkeleton = ({ height = "h-96" }: { height?: string }) => <Skeleton className={`w-full ${height}`} />;

const loadMarkdownEditor = () => import("@/components/components/custom/MarkdownEditor");
export const LazyMarkdownEditor = dynamic(loadMarkdownEditor, {
  ssr: false,
  loading: () => <BlockSkeleton height="h-[32rem]" />,
});
export const preloadMarkdownEditor = () => void loadMarkdownEditor();

export const LazyPDFViewer = dynamic(() => import("@/components/components/custom/PDFViewer"), {
  ssr: false,
  loading: () => <BlockSkeleton height="h-[40rem]" />,
});

export const LazyVideoPlayer = dynamic(() => import("@/components/components/custom/Video/VideoPlayer"), {
  ssr: false,
  loading: () => <Skeleton className="aspect-video w-full" />,
});

// SSR kept on: the calendar renders useful static markup before hydration.
export const LazyCalendar = dynamic(() => import("@/components/components/custom/Calender"), {
  loading: () => <BlockSkeleton height="h-80" />,
});
