'use client'

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  ReactNode
} from 'react'

// 1. Shared Context & Guard Hook
interface DropdownContextType {
  isOpen: boolean
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
  selectedValue: string
  setSelectedValue: (value: string) => void
}

const DropdownContext = createContext<DropdownContextType | undefined>(undefined)

function useDropdownContext() {
  const context = useContext(DropdownContext)
  if (!context) {
    throw new Error('Dropdown sub-components must be wrapped inside a <Dropdown> provider.')
  }
  return context
}

// 2. Parent Component
interface DropdownProps {
  children: ReactNode
  defaultValue?: string
  onChange?: (value: string) => void
  className?: string
}

export function Dropdown({
  children,
  defaultValue = '',
  onChange,
  className = ''
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedValue, setSelectedValue] = useState(defaultValue)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleSelect = (value: string) => {
    setSelectedValue(value)
    setIsOpen(false)
    if (onChange) onChange(value)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <DropdownContext.Provider
      value={{ isOpen, setIsOpen, selectedValue, setSelectedValue: handleSelect }}
    >
      <div ref={containerRef} className={`relative inline-block text-start ${className}`}>
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

// 3. Sub-components

// Trigger Button
export function DropdownTrigger({
  children,
  className = ''
}: {
  children: ReactNode
  className?: string
}) {
  const { isOpen, setIsOpen } = useDropdownContext()
  return (
    <button
      onClick={() => setIsOpen(!isOpen)}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      type="button"
      className={`inline-flex items-center justify-between gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm font-semibold text-slate-200 shadow-md transition-all active:scale-95 ${className}`}
    >
      {children}
    </button>
  )
}

// Menu Wrapper
export function DropdownMenu({
  children,
  className = '',
  align = 'left'
}: {
  children: ReactNode
  className?: string
  align?: 'left' | 'right'
}) {
  const { isOpen } = useDropdownContext()
  if (!isOpen) return null

  const alignmentClass = align === 'right' ? 'end-0' : 'start-0'

  return (
    <div
      role="listbox"
      className={`absolute ${alignmentClass} mt-2 w-56 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl p-1.5 z-50 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 ${className}`}
    >
      {children}
    </div>
  )
}

// Selectable Item
export interface ItemProps {
  value: string
  children: ReactNode
  className?: string
}

export function DropdownItem({ value, children, className = '' }: ItemProps) {
  const { selectedValue, setSelectedValue } = useDropdownContext()
  const isSelected = selectedValue === value

  return (
    <div
      role="option"
      aria-selected={isSelected}
      onClick={() => setSelectedValue(value)}
      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
        isSelected
          ? 'bg-indigo-600/20 text-indigo-300 font-semibold'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      } ${className}`}
    >
      {children}
    </div>
  )
}

// Optional Header sub-component
export function DropdownHeader({
  children,
  className = ''
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`px-3 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider ${className}`}
    >
      {children}
    </div>
  )
}

// Optional Divider sub-component
export function DropdownDivider({ className = '' }: { className?: string }) {
  return <div className={`my-1.5 h-px bg-slate-800 ${className}`} />
}

// Attach compound sub-components to main Dropdown function
Dropdown.Trigger = DropdownTrigger
Dropdown.Menu = DropdownMenu
Dropdown.Item = DropdownItem
Dropdown.Header = DropdownHeader
Dropdown.Divider = DropdownDivider

export default Dropdown
