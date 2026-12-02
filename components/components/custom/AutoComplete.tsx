'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Search, X, Check } from 'lucide-react'

export interface AutoCompleteOption {
  id: string
  label: string
  category?: string
}

const DEFAULT_OPTIONS: AutoCompleteOption[] = [
  { id: '1', label: 'Next.js 15 App Router', category: 'Framework' },
  { id: '2', label: 'React Server Components', category: 'Framework' },
  { id: '3', label: 'Tailwind CSS v4', category: 'Styling' },
  { id: '4', label: 'TypeScript Strict Mode', category: 'Language' },
  { id: '5', label: 'Lucide Icons System', category: 'UI' },
  { id: '6', label: 'Shadcn UI Primitives', category: 'UI' },
  { id: '7', label: 'Zustand State Management', category: 'State' },
  { id: '8', label: 'TanStack Query (React Query)', category: 'Data Fetching' },
  { id: '9', label: 'Prisma ORM', category: 'Database' },
]

interface AutoCompleteProps {
  options?: AutoCompleteOption[]
  placeholder?: string
  onSelect?: (option: AutoCompleteOption | null) => void
}

export const AutoComplete: React.FC<AutoCompleteProps> = ({
  options = DEFAULT_OPTIONS,
  placeholder = 'Search components, frameworks...',
  onSelect,
}) => {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState<AutoCompleteOption | null>(null)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)

  const filteredOptions = options.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (option: AutoCompleteOption) => {
    setSelectedOption(option)
    setQuery(option.label)
    setIsOpen(false)
    if (onSelect) onSelect(option)
  }

  const handleClear = () => {
    setQuery('')
    setSelectedOption(null)
    setIsOpen(false)
    if (onSelect) onSelect(null)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true)
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        const option = filteredOptions[highlightedIndex]
        if (option) handleSelect(option)
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
        AutoComplete Search
      </label>
      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
            setHighlightedIndex(0)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl ps-10 pe-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <ul className="absolute z-50 mt-2 w-full max-h-60 overflow-y-auto rounded-xl bg-slate-900 border border-slate-800 p-1.5 shadow-2xl space-y-1">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((item, idx) => {
              const isSelected = selectedOption?.id === item.id
              const isHighlighted = idx === highlightedIndex
              return (
                <li
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                    isHighlighted ? 'bg-indigo-600/20 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.label}</span>
                    {item.category && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                        {item.category}
                      </span>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
                </li>
              )
            })
          ) : (
            <li className="px-3 py-3 text-center text-xs text-slate-500">No results found</li>
          )}
        </ul>
      )}
    </div>
  )
}

export default AutoComplete
