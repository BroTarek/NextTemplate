'use client'

import React from 'react'
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form'

interface Option {
  value: string
  label: string
}

interface RHFSelectProps<T extends FieldValues>
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  name: Path<T>
  label: string
  options: Option[]
  helperText?: string
}

export function RHFSelect<T extends FieldValues>({
  name,
  label,
  options,
  helperText,
  className = '',
  ...props
}: RHFSelectProps<T>) {
  const { control } = useFormContext<T>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-semibold text-slate-300">{label}</label>
          <select
            {...field}
            {...props}
            value={field.value ?? ''}
            className={`w-full px-3.5 py-2.5 bg-slate-900 border rounded-xl text-xs text-white focus:outline-none transition-colors ${
              error
                ? 'border-rose-500/80 focus:border-rose-500'
                : 'border-slate-800 focus:border-indigo-500'
            } ${className}`}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                {opt.label}
              </option>
            ))}
          </select>
          {error ? (
            <span className="text-[11px] font-medium text-rose-400">{error.message}</span>
          ) : helperText ? (
            <span className="text-[11px] text-slate-500">{helperText}</span>
          ) : null}
        </div>
      )}
    />
  )
}
