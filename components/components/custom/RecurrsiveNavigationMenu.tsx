'use client'

import React, { useState, useMemo } from 'react'
import {
    ChevronRight,
    ChevronDown,
    Folder,
    FileText,
    LayoutDashboard,
    Settings,
    Layers,
    Search,
    Shield,
    Users,
    CreditCard,
    BarChart3,
    Compass,
    Plus,
    Minus,
    ExternalLink
} from 'lucide-react'

export interface NavItemType {
    id: string
    label: string
    icon?: React.ElementType
    badge?: string | number
    badgeColor?: string
    href?: string
    children?: NavItemType[]
}

const sampleNavData: NavItemType[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        badge: 'New',
        badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
        id: 'projects',
        label: 'Projects',
        icon: Layers,
        children: [
            {
                id: 'web-apps',
                label: 'Web Applications',
                icon: Folder,
                children: [
                    { id: 'nextjs-template', label: 'Next.js Boilerplate', icon: FileText, badge: 'v2.0' },
                    { id: 'react-dashboard', label: 'Admin Dashboard', icon: FileText },
                    { id: 'landing-pages', label: 'Marketing Sites', icon: FileText }
                ]
            },
            {
                id: 'mobile-apps',
                label: 'Mobile Apps',
                icon: Folder,
                children: [
                    { id: 'ios-app', label: 'iOS Swift App', icon: FileText },
                    { id: 'android-app', label: 'Android Kotlin', icon: FileText },
                    { id: 'react-native', label: 'React Native Cross-Platform', icon: FileText }
                ]
            },
            { id: 'cloud-services', label: 'Cloud Infrastructure', icon: FileText }
        ]
    },
    {
        id: 'analytics',
        label: 'Analytics & Reports',
        icon: BarChart3,
        children: [
            { id: 'realtime', label: 'Real-time Metrics', icon: FileText },
            { id: 'performance', label: 'Performance Audit', icon: FileText },
            {
                id: 'reports',
                label: 'Exported Reports',
                icon: Folder,
                children: [
                    { id: 'q1-report', label: 'Q1 Financial Summary', icon: FileText },
                    { id: 'q2-report', label: 'Q2 Growth Matrix', icon: FileText }
                ]
            }
        ]
    },
    {
        id: 'settings',
        label: 'Settings & Administration',
        icon: Settings,
        children: [
            { id: 'profile', label: 'User Profile', icon: Users },
            { id: 'security', label: 'Security & Auth', icon: Shield },
            { id: 'billing', label: 'Billing & Subscriptions', icon: CreditCard, badge: 'Pro' }
        ]
    }
]

interface NavItemProps {
    item: NavItemType
    depth?: number
    activeId: string
    onSelect: (id: string) => void
    searchQuery: string
    expandedIds: Set<string>
    toggleExpand: (id: string) => void
}

const NavItemNode: React.FC<NavItemProps> = ({
    item,
    depth = 0,
    activeId,
    onSelect,
    searchQuery,
    expandedIds,
    toggleExpand
}) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedIds.has(item.id)
    const isActive = activeId === item.id
    const IconComponent = item.icon || (hasChildren ? Folder : FileText)

    // Check if node matches search query or has matching descendants
    const matchesSearch = useMemo(() => {
        if (!searchQuery) return true
        const query = searchQuery.toLowerCase()
        const checkItem = (navItem: NavItemType): boolean => {
            if (navItem.label.toLowerCase().includes(query)) return true
            if (navItem.children) {
                return navItem.children.some(checkItem)
            }
            return false
        }
        return checkItem(item)
    }, [item, searchQuery])

    if (!matchesSearch) return null

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (hasChildren) {
            toggleExpand(item.id)
        } else {
            onSelect(item.id)
        }
    }

    return (
        <div className="select-none">
            <div
                onClick={handleClick}
                style={{ paddingLeft: `${depth * 18 + 12}px` }}
                className={`group flex items-center justify-between py-2.5 pe-3 my-0.5 rounded-lg cursor-pointer text-sm font-medium transition-all duration-200 ${
                    isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
            >
                <div className="flex items-center space-x-2.5 min-w-0 truncate">
                    {hasChildren && (
                        <span className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-transform">
                            {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                            ) : (
                                <ChevronRight className="w-4 h-4" />
                            )}
                        </span>
                    )}

                    <IconComponent
                        className={`w-4 h-4 flex-shrink-0 ${
                            isActive
                                ? 'text-white'
                                : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400'
                        }`}
                    />

                    <span className="truncate">{item.label}</span>
                </div>

                <div className="flex items-center space-x-1.5 ms-2 flex-shrink-0">
                    {item.badge && (
                        <span
                            className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
                                isActive
                                    ? 'bg-white/20 text-white border-white/30'
                                    : item.badgeColor ||
                                      'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                        >
                            {item.badge}
                        </span>
                    )}
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div className="relative ps-2 space-y-0.5 before:absolute before:start-[19px] before:top-0 before:bottom-2 before:w-[1px] before:bg-slate-200 dark:before:bg-slate-800">
                    {item.children!.map((child) => (
                        <NavItemNode
                            key={child.id}
                            item={child}
                            depth={depth + 1}
                            activeId={activeId}
                            onSelect={onSelect}
                            searchQuery={searchQuery}
                            expandedIds={expandedIds}
                            toggleExpand={toggleExpand}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export const RecurrsiveNavigationMenu = () => {
    const [activeId, setActiveId] = useState<string>('nextjs-template')
    const [searchQuery, setSearchQuery] = useState<string>('')
    const [expandedIds, setExpandedIds] = useState<Set<string>>(
        new Set(['projects', 'web-apps'])
    )

    const toggleExpand = (id: string) => {
        setExpandedIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }

    const expandAll = () => {
        const allIds = new Set<string>()
        const collectIds = (items: NavItemType[]) => {
            items.forEach((item) => {
                if (item.children) {
                    allIds.add(item.id)
                    collectIds(item.children)
                }
            })
        }
        collectIds(sampleNavData)
        setExpandedIds(allIds)
    }

    const collapseAll = () => {
        setExpandedIds(new Set())
    }

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Compass className="w-6 h-6 text-blue-500" />
                        Recursive Navigation Menu
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Dynamic multi-level sidebar tree structure with filter search and collapse support.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={expandAll}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" /> Expand All
                    </button>
                    <button
                        onClick={collapseAll}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <Minus className="w-3.5 h-3.5" /> Collapse All
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Sidebar Navigation Tree */}
                <div className="md:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
                    {/* Search Input */}
                    <div className="relative mb-4">
                        <Search className="absolute start-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Filter navigation..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full ps-9 pe-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                        />
                    </div>

                    {/* Navigation Items */}
                    <div className="space-y-1 max-h-[480px] overflow-y-auto pe-1 custom-scrollbar">
                        {sampleNavData.map((item) => (
                            <NavItemNode
                                key={item.id}
                                item={item}
                                activeId={activeId}
                                onSelect={setActiveId}
                                searchQuery={searchQuery}
                                expandedIds={expandedIds}
                                toggleExpand={toggleExpand}
                            />
                        ))}
                    </div>
                </div>

                {/* Content Details Display Area */}
                <div className="md:col-span-2 bg-gradient-to-br from-slate-50 to-slate-100/60 dark:from-slate-900 dark:to-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800/50">
                                Active Node
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                                ID: {activeId}
                            </span>
                        </div>

                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white capitalize mb-2">
                            {activeId.replace('-', ' ')}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                            You have selected the node <code className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 rounded text-blue-600 dark:text-blue-400 text-xs font-mono">{activeId}</code> from the recursive menu tree.
                            The menu component recursively processes nested items to any depth using clean React component recursion.
                        </p>

                        <div className="grid grid-cols-2 gap-4 my-4">
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                                <p className="text-xs font-medium text-slate-400">Total Expanded Items</p>
                                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{expandedIds.size}</p>
                            </div>
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                                <p className="text-xs font-medium text-slate-400">Filter Query</p>
                                <p className="text-lg font-semibold text-slate-800 dark:text-slate-100 mt-1 truncate">
                                    {searchQuery ? `"${searchQuery}"` : 'None'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                        <span>Status: Operational</span>
                        <a
                            href="#"
                            onClick={(e) => e.preventDefault()}
                            className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            Open Node Settings <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RecurrsiveNavigationMenu