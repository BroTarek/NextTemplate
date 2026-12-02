'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface V4WizardNavigationProps {
  currentStep: number
  onPrev: () => void
  onNext: () => void
}

export const V4WizardNavigation: React.FC<V4WizardNavigationProps> = ({
  currentStep,
  onPrev,
  onNext,
}) => {
  if (currentStep >= 4) return null

  return (
    <div className="bg-slate-900/80 px-6 py-3.5 border-t border-slate-800 flex items-center justify-between">
      <button
        type="button"
        disabled={currentStep === 1}
        onClick={onPrev}
        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <button
        type="button"
        onClick={onNext}
        className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center gap-1.5 transition-all active:scale-95"
      >
        <span>Continue</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
