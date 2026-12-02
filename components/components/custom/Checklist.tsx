
'use client'

import { useState } from 'react'

export interface ChecklistItem {
  id: string
  label: string
  completed?: boolean
}

interface ChecklistProps {
  initialItems?: ChecklistItem[]
}

const DEFAULT_ITEMS: ChecklistItem[] = Array.from({ length: 5 }, (_, i) => ({
  id: `item-${i + 1}`,
  label: `Checklist item ${i + 1}`,
  completed: false,
}))
/*
toggleItem=(id:number)=>{
setItems((prev)=>prev.map((item)=>item.id===`item-${id + 1}`?{...item,completed:true}:item)
}
*/
const Checklist = ({ initialItems = DEFAULT_ITEMS }: ChecklistProps) => {
  const [items, setItems] = useState<ChecklistItem[]>(initialItems)

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    )
  }

  return (
    <fieldset className="flex flex-col gap-3 p-4 rounded-lg border border-border bg-card max-w-md">
      <legend className="px-2 text-sm font-semibold text-foreground">
        Checklist
      </legend>
      {items.map((item) => {
        const inputId = `checklist-input-${item.id}`
        return (
          <div key={item.id} className="flex items-center gap-3">
            <input
              type="checkbox"
              id={inputId}
              name={`checklist-item-${item.id}`}
              checked={item.completed ?? false}
              onChange={() => toggleItem(item.id)}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary cursor-pointer"
            />
            <label
              htmlFor={inputId}
              className={`text-sm font-medium leading-none cursor-pointer select-none ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'
                }`}
            >
              {item.label}
            </label>
          </div>


        )
      })}
    </fieldset>
  )
}

export default Checklist
