'use client'

import React, { useState } from 'react'
import {
    FileText,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    RotateCw,
    Download,
    Printer,
    Search,
    Sidebar,
    Maximize2,
    Sun,
    Moon,
    Check,
    Bookmark,
    Layers,
    X
} from 'lucide-react'

interface PDFPageData {
    pageNumber: number
    title: string
    subtitle: string
    content: string[]
    tag: string
}

const mockPDFData: PDFPageData[] = [
    {
        pageNumber: 1,
        title: 'Executive Architecture Overview',
        subtitle: 'Next.js 16 App Router & Modern Web Design System',
        content: [
            'This document provides a comprehensive technical overview of the modern enterprise frontend architecture.',
            'Key goals include zero-bundle-bloat performance, accessible React Server Components, server-side data fetching patterns, and flexible layout primitives.',
            'Features robust TypeScript end-to-end type safety, Tailwind CSS design tokens, and modular UI component architecture.'
        ],
        tag: 'DOCUMENTATION'
    },
    {
        pageNumber: 2,
        title: 'Core Architecture & State Flow',
        subtitle: 'Reactivity, Query Caching, and Hydration Strategy',
        content: [
            '1. React Server Components handle initial static data rendering on the edge.',
            '2. Client Components hydrate interactively for dynamic state, forms, and client-side UI widgets.',
            '3. TanStack Query manages async cache invalidation, polling, and background synchronization.',
            '4. Micro-animations and CSS variables enable seamless theme switching and responsive glassmorphism effects.'
        ],
        tag: 'ARCHITECTURE'
    },
    {
        pageNumber: 3,
        title: 'Performance & Bundle Benchmark',
        subtitle: 'Lighthouse & Web Vitals Target Standards',
        content: [
            'First Contentful Paint (FCP): < 0.8s on 4G connection.',
            'Largest Contentful Paint (LCP): < 1.2s across all core routes.',
            'Cumulative Layout Shift (CLS): 0.00 zero layout shift guaranteed.',
            'Total Blocking Time (TBT): < 50ms with optimized code splitting and dynamic imports.'
        ],
        tag: 'BENCHMARKS'
    },
    {
        pageNumber: 4,
        title: 'Deployment & Security Guidelines',
        subtitle: 'CI/CD Pipelines, CSP Headers, and Auth Management',
        content: [
            'All builds are automatically validated via strict TypeScript typechecks and ESLint rules.',
            'Content Security Policy (CSP) headers enforce strict script execution origins.',
            'OAuth 2.0 and JWT token storage utilize HTTP-only secure cookies.'
        ],
        tag: 'SECURITY'
    }
]

export const PDFViewer = () => {
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [zoomLevel, setZoomLevel] = useState<number>(100)
    const [rotation, setRotation] = useState<number>(0)
    const [showSidebar, setShowSidebar] = useState<boolean>(true)
    const [searchQuery, setSearchQuery] = useState<string>('')
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false)
    const [isBookmarked, setIsBookmarked] = useState<boolean>(false)

    const totalPages = mockPDFData.length
    // currentPage is clamped to 1..totalPages by the controls; fall back to page 1 defensively.
    const currentPageData = (mockPDFData[currentPage - 1] ?? mockPDFData[0])!

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage((prev) => prev - 1)
    }

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage((prev) => prev + 1)
    }

    const handleZoomIn = () => {
        if (zoomLevel < 200) setZoomLevel((prev) => prev + 25)
    }

    const handleZoomOut = () => {
        if (zoomLevel > 50) setZoomLevel((prev) => prev - 25)
    }

    const handleRotate = () => {
        setRotation((prev) => (prev + 90) % 360)
    }

    return (
        <div className="max-w-5xl mx-auto p-4 space-y-4">
            {/* Component Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            PDF Viewer Component
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Architecture_Specification_2026.pdf (1.4 MB)
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsBookmarked(!isBookmarked)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                            isBookmarked
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                    >
                        <Bookmark className="w-3.5 h-3.5" />
                        {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                    </button>
                </div>
            </div>

            {/* Main Viewer Container */}
            <div className="border border-slate-300 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-950 shadow-lg">
                {/* PDF Toolbar */}
                <div className="bg-slate-900 text-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs border-b border-slate-800">
                    {/* Left Section: Sidebar & Page controls */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowSidebar(!showSidebar)}
                            title="Toggle Sidebar"
                            className={`p-1.5 rounded-lg transition-colors ${
                                showSidebar ? 'bg-slate-700 text-white' : 'hover:bg-slate-800 text-slate-400'
                            }`}
                        >
                            <Sidebar className="w-4 h-4" />
                        </button>

                        <div className="h-4 w-[1px] bg-slate-700 mx-1" />

                        <div className="flex items-center gap-1">
                            <button
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="font-mono px-2 py-0.5 bg-slate-800 rounded text-slate-200">
                                {currentPage} / {totalPages}
                            </span>
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                                className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Middle Section: Zoom Controls */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleZoomOut}
                            disabled={zoomLevel <= 50}
                            title="Zoom Out"
                            className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 text-slate-300"
                        >
                            <ZoomOut className="w-4 h-4" />
                        </button>
                        <span className="font-mono text-xs w-12 text-center bg-slate-800 py-0.5 rounded text-blue-400 font-semibold">
                            {zoomLevel}%
                        </span>
                        <button
                            onClick={handleZoomIn}
                            disabled={zoomLevel >= 200}
                            title="Zoom In"
                            className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 text-slate-300"
                        >
                            <ZoomIn className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleRotate}
                            title="Rotate Clockwise"
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 ms-1"
                        >
                            <RotateCw className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Right Section: Utilities (Search, Theme, Download, Print) */}
                    <div className="flex items-center gap-2">
                        <div className="relative hidden md:block">
                            <Search className="w-3.5 h-3.5 absolute start-2.5 top-2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search PDF..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-36 ps-8 pe-2 py-1 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute end-2 top-2 text-slate-400 hover:text-white"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                        </div>

                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            title="Toggle Reader Mode"
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
                        >
                            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <button
                            onClick={() => alert(`Downloading Architecture_Specification_2026.pdf (Page ${currentPage})`)}
                            title="Download Document"
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
                        >
                            <Download className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => window.print()}
                            title="Print Document"
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
                        >
                            <Printer className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Main Content View with Sidebar */}
                <div className="flex h-[560px] overflow-hidden relative">
                    {/* Thumbnail Sidebar */}
                    {showSidebar && (
                        <div className="w-48 bg-slate-800 border-e border-slate-700 p-3 overflow-y-auto space-y-3 flex-shrink-0 custom-scrollbar">
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5" /> Pages ({totalPages})
                            </p>
                            {mockPDFData.map((page) => (
                                <div
                                    key={page.pageNumber}
                                    onClick={() => setCurrentPage(page.pageNumber)}
                                    className={`cursor-pointer rounded-lg p-2 transition-all border ${
                                        currentPage === page.pageNumber
                                            ? 'bg-blue-600/20 border-blue-500 shadow'
                                            : 'bg-slate-900/60 border-slate-700/60 hover:border-slate-500'
                                    }`}
                                >
                                    <div className="aspect-[1/1.3] bg-white rounded p-1.5 flex flex-col justify-between shadow-inner">
                                        <div className="h-1.5 w-1/2 bg-slate-300 rounded" />
                                        <div className="space-y-1">
                                            <div className="h-1 bg-slate-200 rounded" />
                                            <div className="h-1 bg-slate-200 rounded w-3/4" />
                                            <div className="h-1 bg-slate-200 rounded w-1/2" />
                                        </div>
                                        <span className="text-[9px] font-bold text-slate-400 self-end">
                                            {page.pageNumber}
                                        </span>
                                    </div>
                                    <p className="text-[11px] font-medium text-slate-300 mt-1.5 truncate text-center">
                                        Page {page.pageNumber}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* PDF Document Canvas Viewport */}
                    <div className="flex-1 overflow-auto p-8 flex justify-center items-start custom-scrollbar">
                        <div
                            style={{
                                transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                                transformOrigin: 'top center',
                                transition: 'transform 0.2s ease-out'
                            }}
                            className={`w-full max-w-xl min-h-[520px] rounded-xl shadow-2xl p-10 flex flex-col justify-between transition-colors ${
                                isDarkMode
                                    ? 'bg-slate-900 text-slate-100 border border-slate-800'
                                    : 'bg-white text-slate-900 border border-slate-200'
                            }`}
                        >
                            {/* Page Header */}
                            <div>
                                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-6">
                                    <span className="text-xs font-bold px-2.5 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded uppercase tracking-wider">
                                        {currentPageData.tag}
                                    </span>
                                    <span className="text-xs text-slate-400 font-mono">
                                        CONFIDENTIAL • PAGE {currentPage}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-extrabold tracking-tight mb-2">
                                    {currentPageData.title}
                                </h3>
                                <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-6">
                                    {currentPageData.subtitle}
                                </p>

                                <div className="space-y-4 text-sm leading-relaxed">
                                    {currentPageData.content.map((paragraph, idx) => {
                                        const isHighlighted =
                                            searchQuery &&
                                            paragraph.toLowerCase().includes(searchQuery.toLowerCase())

                                        return (
                                            <p
                                                key={idx}
                                                className={`p-2 rounded transition-colors ${
                                                    isHighlighted
                                                        ? 'bg-yellow-200 dark:bg-yellow-900/60 text-slate-900 dark:text-yellow-100 font-medium'
                                                        : 'text-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                {paragraph}
                                            </p>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Page Footer */}
                            <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                                <span>Enterprise Standard Specification</span>
                                <span>Page {currentPage} of {totalPages}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PDFViewer