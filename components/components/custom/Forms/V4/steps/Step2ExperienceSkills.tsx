'use client'

import React from 'react'
import { useFormContext, useWatch, useFieldArray } from 'react-hook-form'
import { RHFInput } from '../components/RHFInput'
import { RHFCheckbox } from '../components/RHFCheckbox'
import { V4FormValues } from '../schema'
import { Plus, Trash2, Sparkles, Building2 } from 'lucide-react'

export const Step2ExperienceSkills: React.FC = () => {
  const { control, register } = useFormContext<V4FormValues>()

  // 1. Reactive Watcher (useWatch) for conditional UI logic
  const hasWorkExperience = useWatch({
    control,
    name: 'hasWorkExperience',
  })

  // 2. Dynamic Field Array (useFieldArray) for skills list
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'skills',
  })

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h3 className="text-base font-bold text-white">Experience & Dynamic Skills</h3>
        <p className="text-xs text-slate-400">
          Demonstrates <code className="text-cyan-300 font-mono">useWatch</code> for reactive conditionality and <code className="text-cyan-300 font-mono">useFieldArray</code> for dynamic items.
        </p>
      </div>

      {/* Reactive Watcher Toggle */}
      <div className="space-y-4">
        <RHFCheckbox<V4FormValues>
          name="hasWorkExperience"
          label="I have prior professional work experience"
          description="Checking this requires company details & years of experience (Conditional Schema Refinement)."
        />

        {/* Dynamically Rendered Branch based on useWatch */}
        {hasWorkExperience && (
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
              <Building2 className="w-4 h-4" />
              <span>Prior Work Experience Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <RHFInput<V4FormValues>
                name="currentCompany"
                label="Current / Last Company"
                placeholder="e.g. Acme Corp"
              />
              <RHFInput<V4FormValues>
                name="yearsExperience"
                label="Years of Experience"
                type="number"
                min={1}
                placeholder="e.g. 3"
              />
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Field Array Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-200 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Technical Skills (Dynamic Field Array)</span>
          </label>
          <button
            type="button"
            onClick={() => append({ name: '', level: 'intermediate' })}
            className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Skill</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl"
            >
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  {...register(`skills.${index}.name` as const)}
                  placeholder="Skill Name (e.g. React, Next.js)"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <select
                  {...register(`skills.${index}.level` as const)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Remove Skill"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
