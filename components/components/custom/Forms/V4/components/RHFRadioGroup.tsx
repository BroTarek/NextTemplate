'use client'

import React from 'react'
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form'

interface RadioOption {
  value: string
  label: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
}

interface RHFRadioGroupProps<T extends FieldValues> {
  name: Path<T>
  label: string
  options: RadioOption[]
}

export function RHFRadioGroup<T extends FieldValues>({
  name,
  label,
  options,
}: RHFRadioGroupProps<T>) {
  const { control } = useFormContext<T>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <div className="flex flex-col gap-2 w-full">
          <label className="text-xs font-semibold text-slate-300">{label}</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {options.map((opt) => {
              const isSelected = value === opt.value
              const Icon = opt.icon

              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange(opt.value)}
                  className={`p-3.5 rounded-xl border text-start flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/10'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    {Icon && <Icon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />}
                    <div
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-indigo-400 bg-indigo-500' : 'border-slate-700'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-white">{opt.label}</span>
                  {opt.description && (
                    <span className="text-[10px] text-slate-500 mt-1">{opt.description}</span>
                  )}
                </button>
              )
            })}
          </div>
          {error && <span className="text-[11px] font-medium text-rose-400">{error.message}</span>}
        </div>
      )}
    />
  )
}
