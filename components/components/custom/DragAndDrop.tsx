'use client'

import React, { useState } from 'react'
import { GripVertical, Plus, Trash2 } from 'lucide-react'

export interface DragItem {
  id: string
  title: string
  description?: string
  status?: string
}

const DEFAULT_ITEMS: DragItem[] = [
  { id: '1', title: 'Design System Tokens', description: 'Color palettes, spacing, and typography scale', status: 'In Progress' },
  { id: '2', title: 'Video Player Component', description: 'Custom controls, PiP, and speed selector', status: 'Completed' },
  { id: '3', title: 'Recursive Navigation Tree', description: 'Multi-level nested menu rendering', status: 'Completed' },
  { id: '4', title: 'File Upload Drag & Drop', description: 'Preview cards with upload progress bar', status: 'Pending' },
  { id: '5', title: 'PDF Viewer Canvas', description: 'Page zoom and search filters', status: 'Pending' },
]

export const DragAndDrop: React.FC = () => {
  const [items, setItems] = useState<DragItem[]>(DEFAULT_ITEMS)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [newItemTitle, setNewItemTitle] = useState('')

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newItems = [...items]
    const [draggedItem] = newItems.splice(draggedIndex, 1)
    if (!draggedItem) return
    newItems.splice(index, 0, draggedItem)

    setDraggedIndex(index)
    setItems(newItems)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const addItem = () => {
    if (!newItemTitle.trim()) return
    const newItem: DragItem = {
      id: Date.now().toString(),
      title: newItemTitle.trim(),
      description: 'Custom added item',
      status: 'New',
    }
    setItems((prev) => [...prev, newItem])
    setNewItemTitle('')
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white">Drag & Drop List</h3>
          <p className="text-xs text-slate-400">Reorder tasks by dragging items</p>
        </div>
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          {items.length} items
        </span>
      </div>

      <div className="space-y-2 mb-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`group flex items-center justify-between p-3 rounded-xl border bg-slate-950/80 transition-all cursor-grab active:cursor-grabbing ${
              draggedIndex === index
                ? 'border-indigo-500 bg-indigo-950/30 scale-[1.02] shadow-lg z-10'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <GripVertical className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
              <div>
                <h4 className="text-sm font-medium text-white">{item.title}</h4>
                {item.description && (
                  <p className="text-xs text-slate-400">{item.description}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => removeItem(item.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 transition-all"
              title="Remove item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={newItemTitle}
          onChange={(e) => setNewItemTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add new item..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={addItem}
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-xs font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>
    </div>
  )
}

export default DragAndDrop
