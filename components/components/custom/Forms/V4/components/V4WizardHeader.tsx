'use client'

import React from 'react'
import { ShieldCheck, RotateCcw } from 'lucide-react'

interface V4WizardHeaderProps {
  currentStep: number
  totalSteps: number
  onReset: () => void
}

export const V4WizardHeader: React.FC<V4WizardHeaderProps> = ({
  currentStep,
  totalSteps,
  onReset,
}) => {
  return (
    <div className="bg-slate-900/90 p-4 border-b border-slate-800 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-md">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            V4 Multi-Step Form Engine
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              RHF + Zod + Actions
            </span>
          </h2>
          <p className="text-[11px] text-slate-400">
            Step {currentStep} of {totalSteps} • Managed by <code className="text-cyan-300 font-mono">useReducer</code>
          </p>
        </div>
      </div>

      {/* Reset Button */}
      <button
        type="button"
        onClick={onReset}
        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors text-xs flex items-center gap-1"
        title="Reset Form"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Reset</span>
      </button>
    </div>
  )
}
