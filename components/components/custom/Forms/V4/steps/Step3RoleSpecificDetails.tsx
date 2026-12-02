'use client'

import React from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { RHFInput } from '../components/RHFInput'
import { RHFSelect } from '../components/RHFSelect'
import { V4FormValues } from '../schema'
import { Code2, Palette, Users, Layers } from 'lucide-react'

export const Step3RoleSpecificDetails: React.FC = () => {
  const { control } = useFormContext<V4FormValues>()

  // Reactive watcher for Discriminated Union role selection
  const selectedRole = useWatch({
    control,
    name: 'role',
  })

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <span>Role Specific Parameters</span>
          <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">
            Discriminated Union: {selectedRole}
          </span>
        </h3>
        <p className="text-xs text-slate-400">
          Fields rendered are dynamically dictated by Zod Discriminated Union rules for{' '}
          <strong className="text-white font-mono">{selectedRole}</strong>.
        </p>
      </div>

      {/* Developer Fields */}
      {selectedRole === 'developer' && (
        <div className="p-4 bg-slate-900/90 border border-indigo-500/30 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-400">
            <Code2 className="w-4 h-4" />
            <span>Developer Profile Configuration</span>
          </div>

          <RHFInput<V4FormValues>
            name="githubUrl"
            label="GitHub Profile URL"
            placeholder="https://github.com/username"
            helperText="Link to your public repositories or open-source profile."
          />

          <RHFSelect<V4FormValues>
            name="primaryStack"
            label="Primary Technology Stack"
            options={[
              { value: 'frontend', label: 'Frontend Development (React / Next.js)' },
              { value: 'backend', label: 'Backend Development (Node.js / Python)' },
              { value: 'fullstack', label: 'Fullstack Development' },
            ]}
          />
        </div>
      )}

      {/* Designer Fields */}
      {selectedRole === 'designer' && (
        <div className="p-4 bg-slate-900/90 border border-purple-500/30 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
            <Palette className="w-4 h-4" />
            <span>Designer Profile Configuration</span>
          </div>

          <RHFInput<V4FormValues>
            name="portfolioUrl"
            label="Design Portfolio URL"
            placeholder="https://dribbble.com/designer"
            helperText="Link to Dribbble, Behance, or your personal website."
          />

          <RHFSelect<V4FormValues>
            name="designTool"
            label="Primary Design Tool"
            options={[
              { value: 'figma', label: 'Figma' },
              { value: 'adobe_xd', label: 'Adobe XD' },
              { value: 'sketch', label: 'Sketch' },
            ]}
          />
        </div>
      )}

      {/* Manager Fields */}
      {selectedRole === 'manager' && (
        <div className="p-4 bg-slate-900/90 border border-emerald-500/30 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <Users className="w-4 h-4" />
            <span>Management Profile Configuration</span>
          </div>

          <RHFInput<V4FormValues>
            name="teamSize"
            label="Managed Team Size"
            type="number"
            min={1}
            placeholder="e.g. 8"
          />

          <RHFSelect<V4FormValues>
            name="managementStyle"
            label="Management Methodology"
            options={[
              { value: 'agile', label: 'Agile / Scrum' },
              { value: 'kanban', label: 'Kanban' },
              { value: 'waterfall', label: 'Waterfall' },
            ]}
          />
        </div>
      )}
    </div>
  )
}
