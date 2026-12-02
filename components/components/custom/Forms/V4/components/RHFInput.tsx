'use client'

import React from 'react'
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form'

interface RHFInputProps<T extends FieldValues>
  extends React.InputHTMLAttributes<HTMLInputElement> {
  name: Path<T>
  label: string
  helperText?: string
}

export function RHFInput<T extends FieldValues>({
  name,
  label,
  helperText,
  className = '',
  type = 'text',
  ...props
}: RHFInputProps<T>) {
  const { control } = useFormContext<T>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span>{label}</span>
          </label>
          <input
            {...field}
            {...props}
            type={type}
            value={field.value ?? ''}
            className={`w-full px-3.5 py-2.5 bg-slate-900 border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors ${
              error
                ? 'border-rose-500/80 focus:border-rose-500'
                : 'border-slate-800 focus:border-indigo-500'
            } ${className}`}
          />
          {error ? (
            <span className="text-[11px] font-medium text-rose-400 animate-in fade-in duration-150">
              {error.message}
            </span>
          ) : helperText ? (
            <span className="text-[11px] text-slate-500">{helperText}</span>
          ) : null}
        </div>
      )}
    />
  )
}
