'use client'

import React from 'react'
import { CheckCircle2 } from 'lucide-react'

export interface StepItem {
  number: number
  title: string
  icon: React.ComponentType<{ className?: string }>
}

interface V4WizardProgressProps {
  steps: StepItem[]
  currentStep: number
  maxStepReached: number
  onGoToStep: (stepNumber: number) => void
}

export const V4WizardProgress: React.FC<V4WizardProgressProps> = ({
  steps,
  currentStep,
  maxStepReached,
  onGoToStep,
}) => {
  return (
    <div className="bg-slate-900/40 px-6 py-3 border-b border-slate-800/80">
      <div className="grid grid-cols-4 gap-2 relative">
        {steps.map((st) => {
          const isActive = currentStep === st.number
          const isCompleted = currentStep > st.number

          return (
            <button
              key={st.number}
              type="button"
              onClick={() => onGoToStep(st.number)}
              disabled={st.number > maxStepReached}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-center transition-all ${
                isActive
                  ? 'bg-indigo-600/20 border border-indigo-500 text-indigo-300 font-semibold'
                  : isCompleted
                  ? 'text-emerald-400 hover:bg-slate-800'
                  : 'text-slate-600 opacity-60 cursor-not-allowed'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : st.number}
              </div>
              <span className="text-[11px] truncate hidden sm:inline">{st.title}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
