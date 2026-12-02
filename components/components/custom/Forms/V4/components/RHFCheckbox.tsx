'use client'

import React from 'react'
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form'

interface RHFCheckboxProps<T extends FieldValues> {
  name: Path<T>
  label: string
  description?: string
}

export function RHFCheckbox<T extends FieldValues>({
  name,
  label,
  description,
}: RHFCheckboxProps<T>) {
  const { control } = useFormContext<T>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...field }, fieldState: { error } }) => (
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-3 p-3 bg-slate-900/60 border border-slate-800 rounded-xl cursor-pointer hover:bg-slate-900 transition-colors">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => onChange(e.target.checked)}
              {...field}
              className="mt-0.5 w-4 h-4 rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
            />
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-200">{label}</span>
              {description && (
                <span className="text-[11px] text-slate-400 mt-0.5">{description}</span>
              )}
            </div>
          </label>
          {error && (
            <span className="text-[11px] font-medium text-rose-400 ms-1">
              {error.message}
            </span>
          )}
        </div>
      )}
    />
  )
}
