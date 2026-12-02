'use client'

import React from 'react'
import { useFormContext } from 'react-hook-form'
import { V4FormValues } from '../schema'
import { ServerActionResult } from '../actions'
import { CheckCircle2, User, Building2, Code2, Sparkles, Send, Loader2, AlertCircle } from 'lucide-react'

interface Step4Props {
  isSubmitting: boolean
  submitResult: ServerActionResult | null
  onSubmit: () => void
}

export const Step4ReviewSubmit: React.FC<Step4Props> = ({
  isSubmitting,
  submitResult,
  onSubmit,
}) => {
  const { getValues } = useFormContext<V4FormValues>()
  const data = getValues()

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <span>Review & Submit Application</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        </h3>
        <p className="text-xs text-slate-400">
          Inspect your validated data summary before dispatching via Next.js Server Action.
        </p>
      </div>

      {/* Summary Card */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4 text-xs">
        {/* Section 1: Personal Info */}
        <div className="space-y-1.5 pb-3 border-b border-slate-800">
          <div className="font-semibold text-indigo-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>Applicant Details</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-300">
            <div>
              <span className="text-slate-500">Name:</span> {data.firstName} {data.lastName}
            </div>
            <div>
              <span className="text-slate-500">Email:</span> {data.email}
            </div>
          </div>
        </div>

        {/* Section 2: Role Details */}
        <div className="space-y-1.5 pb-3 border-b border-slate-800">
          <div className="font-semibold text-purple-400 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" />
            <span>Role Configuration ({data.role})</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-300">
            {data.role === 'developer' && (
              <>
                <div>
                  <span className="text-slate-500">GitHub:</span> {data.githubUrl || 'N/A'}
                </div>
                <div>
                  <span className="text-slate-500">Stack:</span> {data.primaryStack}
                </div>
              </>
            )}
            {data.role === 'designer' && (
              <>
                <div>
                  <span className="text-slate-500">Portfolio:</span> {data.portfolioUrl || 'N/A'}
                </div>
                <div>
                  <span className="text-slate-500">Design Tool:</span> {data.designTool}
                </div>
              </>
            )}
            {data.role === 'manager' && (
              <>
                <div>
                  <span className="text-slate-500">Team Size:</span> {data.teamSize}
                </div>
                <div>
                  <span className="text-slate-500">Methodology:</span> {data.managementStyle}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Section 3: Work Experience */}
        <div className="space-y-1.5 pb-3 border-b border-slate-800">
          <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>Professional Experience</span>
          </div>
          <div className="text-slate-300">
            {data.hasWorkExperience ? (
              <span>
                {data.yearsExperience} years at <strong className="text-white">{data.currentCompany}</strong>
              </span>
            ) : (
              <span className="text-slate-500 italic">No prior experience indicated</span>
            )}
          </div>
        </div>

        {/* Section 4: Skills */}
        <div className="space-y-1.5">
          <div className="font-semibold text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Skills List ({data.skills?.length || 0})</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {data.skills?.map((sk, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-[11px] text-slate-300 font-mono"
              >
                {sk.name} <span className="text-indigo-400 font-sans">({sk.level})</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Server Action Result Display */}
      {submitResult && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
            submitResult.success
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {submitResult.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-semibold">{submitResult.message}</div>
            {submitResult.submittedData && (
              <div className="text-[11px] text-emerald-400/80 mt-1 font-mono">
                Validated server payload ID: #{Math.floor(Math.random() * 899999 + 100000)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Button */}
      <button
        type="button"
        disabled={isSubmitting}
        onClick={onSubmit}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-white" />
            <span>Executing Server Action Validation...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Submit via Next.js Server Action</span>
          </>
        )}
      </button>
    </div>
  )
}
