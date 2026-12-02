'use client'

import React, { useState, useMemo } from 'react'
import {
    Filter,
    X,
    Plus,
    Check,
    RotateCcw,
    Tag,
    SlidersHorizontal,
    Search,
    Sparkles
} from 'lucide-react'

interface ChipOption {
    id: string
    label: string
    category: string
    count?: number
}

interface ProductItem {
    id: string
    title: string
    category: string
    tags: string[]
    rating: string
    status: string
    description: string
}

const initialChips: ChipOption[] = [
    // Frameworks
    { id: 'nextjs', label: 'Next.js', category: 'Framework', count: 12 },
    { id: 'react', label: 'React', category: 'Framework', count: 18 },
    { id: 'vue', label: 'Vue.js', category: 'Framework', count: 7 },
    { id: 'svelte', label: 'Svelte', category: 'Framework', count: 5 },

    // Category / Focus
    { id: 'frontend', label: 'Frontend', category: 'Focus', count: 24 },
    { id: 'backend', label: 'Backend API', category: 'Focus', count: 14 },
    { id: 'fullstack', label: 'Fullstack', category: 'Focus', count: 11 },
    { id: 'ui-kit', label: 'UI Kit & Design', category: 'Focus', count: 9 },

    // Status
    { id: 'stable', label: 'Production Ready', category: 'Status', count: 30 },
    { id: 'beta', label: 'Beta Release', category: 'Status', count: 6 },
    { id: 'open-source', label: 'Open Source', category: 'Status', count: 22 }
]

const sampleItems: ProductItem[] = [
    {
        id: '1',
        title: 'NextJS Enterprise Starter',
        category: 'Template',
        tags: ['nextjs', 'react', 'frontend', 'fullstack', 'stable', 'open-source'],
        rating: '4.9',
        status: 'Production Ready',
        description: 'Complete boilerplate with Auth, TailwindCSS, Query Caching, and Prisma ORM.'
    },
    {
        id: '2',
        title: 'Shadcn UI Preset Suite',
        category: 'UI Kit',
        tags: ['react', 'frontend', 'ui-kit', 'stable', 'open-source'],
        rating: '4.8',
        status: 'Production Ready',
        description: 'Re-usable accessible component library built on Radix primitives and Tailwind.'
    },
    {
        id: '3',
        title: 'SvelteKit Micro-Engine',
        category: 'Framework Tool',
        tags: ['svelte', 'frontend', 'beta'],
        rating: '4.6',
        status: 'Beta Release',
        description: 'Lightweight high performance web application framework engine.'
    },
    {
        id: '4',
        title: 'Vue 3 Admin Control Panel',
        category: 'Dashboard',
        tags: ['vue', 'frontend', 'ui-kit', 'stable'],
        rating: '4.7',
        status: 'Production Ready',
        description: 'Responsive admin template with Pinia state management and Vite.'
    },
    {
        id: '5',
        title: 'FastAPI Microservice Core',
        category: 'Backend',
        tags: ['backend', 'stable', 'open-source'],
        rating: '4.9',
        status: 'Production Ready',
        description: 'Python Async OpenAPI REST server with SQLAlchemy and JWT authentication.'
    }
]

export const FilteringChips = () => {
    const [availableChips, setAvailableChips] = useState<ChipOption[]>(initialChips)
    const [selectedChipIds, setSelectedChipIds] = useState<string[]>(['nextjs', 'frontend'])
    const [searchQuery, setSearchQuery] = useState<string>('')
    const [newTagInput, setNewTagInput] = useState<string>('')
    const [selectedCategory, setSelectedCategory] = useState<string>('All')

    const categories = useMemo(() => {
        const catSet = new Set(availableChips.map((c) => c.category))
        return ['All', ...Array.from(catSet)]
    }, [availableChips])

    const toggleChip = (id: string) => {
        setSelectedChipIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        )
    }

    const clearAll = () => {
        setSelectedChipIds([])
    }

    const handleAddNewTag = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTagInput.trim()) return

        const tagId = newTagInput.trim().toLowerCase().replace(/\s+/g, '-')
        if (availableChips.some((c) => c.id === tagId)) {
            if (!selectedChipIds.includes(tagId)) {
                setSelectedChipIds((prev) => [...prev, tagId])
            }
            setNewTagInput('')
            return
        }

        const newChip: ChipOption = {
            id: tagId,
            label: newTagInput.trim(),
            category: 'Custom',
            count: 1
        }

        setAvailableChips((prev) => [...prev, newChip])
        setSelectedChipIds((prev) => [...prev, tagId])
        setNewTagInput('')
    }

    // Filter products based on selected chips and search query
    const filteredItems = useMemo(() => {
        return sampleItems.filter((item) => {
            // Search text match
            const matchesSearch =
                !searchQuery ||
                item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase())

            // Chip filter match (must contain ALL selected chips or AT LEAST ONE if multi-select)
            const matchesChips =
                selectedChipIds.length === 0 ||
                selectedChipIds.some((chipId) => item.tags.includes(chipId))

            return matchesSearch && matchesChips
        })
    }, [searchQuery, selectedChipIds])

    const displayedChips = useMemo(() => {
        if (selectedCategory === 'All') return availableChips
        return availableChips.filter((c) => c.category === selectedCategory)
    }, [availableChips, selectedCategory])

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <SlidersHorizontal className="w-6 h-6 text-blue-500" />
                        Interactive Filtering Chips
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Filter catalog items in real-time with multi-select tag chips and custom tag creation.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {selectedChipIds.length > 0 && (
                        <button
                            onClick={clearAll}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 rounded-lg hover:bg-rose-100 transition-colors"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Clear Selection ({selectedChipIds.length})
                        </button>
                    )}
                </div>
            </div>

            {/* Category Tabs & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                {/* Category Pill Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap ${
                                selectedCategory === cat
                                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Add Custom Tag Form */}
                <form onSubmit={handleAddNewTag} className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-48">
                        <Tag className="w-3.5 h-3.5 absolute start-3 top-2.5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Add tag..."
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            className="w-full ps-8 pe-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 dark:text-slate-100"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={!newTagInput.trim()}
                        className="px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center gap-1"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                </form>
            </div>

            {/* Chips Container Box */}
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Available Filter Tags ({displayedChips.length})</span>
                    <span>Click tags to toggle filter</span>
                </div>

                <div className="flex flex-wrap gap-2">
                    {displayedChips.map((chip) => {
                        const isSelected = selectedChipIds.includes(chip.id)
                        return (
                            <button
                                key={chip.id}
                                onClick={() => toggleChip(chip.id)}
                                className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
                                    isSelected
                                        ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20 scale-[1.02]'
                                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-slate-700/60'
                                }`}
                            >
                                {isSelected ? (
                                    <Check className="w-3.5 h-3.5 text-white" />
                                ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 group-hover:bg-blue-500" />
                                )}
                                <span>{chip.label}</span>
                                {chip.count !== undefined && (
                                    <span
                                        className={`px-1.5 py-0.2 text-[10px] rounded-full font-mono ${
                                            isSelected
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                                        }`}
                                    >
                                        {chip.count}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Active Filters Summary Bar */}
            {selectedChipIds.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 p-3 rounded-xl">
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1">
                        <Filter className="w-3.5 h-3.5" /> Active ({selectedChipIds.length}):
                    </span>
                    {selectedChipIds.map((id) => {
                        const chipObj = availableChips.find((c) => c.id === id)
                        const label = chipObj ? chipObj.label : id
                        return (
                            <span
                                key={id}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800 shadow-xs"
                            >
                                {label}
                                <button
                                    onClick={() => toggleChip(id)}
                                    className="hover:text-rose-500 text-blue-400 ms-0.5"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )
                    })}
                </div>
            )}

            {/* Live Filtered Results Grid */}
            <div className="space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <span>Matching Results ({filteredItems.length})</span>
                    <span className="text-xs text-slate-400 font-normal">Updated live</span>
                </div>

                {filteredItems.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                        <Filter className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No items match your active chips</p>
                        <p className="text-xs text-slate-500 mt-1">Try deselecting some chips or clearing filters.</p>
                        <button
                            onClick={clearAll}
                            className="mt-3 px-4 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredItems.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                            {item.category}
                                        </span>
                                        <h4 className="text-base font-bold text-slate-900 dark:text-white">
                                            {item.title}
                                        </h4>
                                    </div>
                                    <span className="px-2 py-0.5 text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 rounded-full flex items-center gap-1">
                                        ★ {item.rating}
                                    </span>
                                </div>

                                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                    {item.description}
                                </p>

                                <div className="flex flex-wrap gap-1 pt-1">
                                    {item.tags.map((t) => (
                                        <span
                                            key={t}
                                            className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                                                selectedChipIds.includes(t)
                                                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                            }`}
                                        >
                                            #{t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default FilteringChips