'use client'

import React from 'react'
import { RHFInput } from '../components/RHFInput'
import { RHFRadioGroup } from '../components/RHFRadioGroup'
import { V4FormValues } from '../schema'
import { Code2, Palette, Users } from 'lucide-react'

export const Step1PersonalDetails: React.FC = () => {
  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div>
        <h3 className="text-base font-bold text-white">Personal Information & Role</h3>
        <p className="text-xs text-slate-400">
          Enter your contact details and select your applicant role.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <RHFInput<V4FormValues>
          name="firstName"
          label="First Name"
          placeholder="e.g. Tareq"
        />
        <RHFInput<V4FormValues>
          name="lastName"
          label="Last Name"
          placeholder="e.g. Al-Developer"
        />
      </div>

      <RHFInput<V4FormValues>
        name="email"
        label="Email Address"
        type="email"
        placeholder="e.g. tareq@example.com"
      />

      <RHFRadioGroup<V4FormValues>
        name="role"
        label="Applicant Role (Discriminated Union Target)"
        options={[
          {
            value: 'developer',
            label: 'Software Engineer',
            description: 'Frontend, Backend, or Fullstack',
            icon: Code2,
          },
          {
            value: 'designer',
            label: 'UI/UX Designer',
            description: 'Figma, Adobe XD, or Sketch',
            icon: Palette,
          },
          {
            value: 'manager',
            label: 'Engineering Manager',
            description: 'Agile, Kanban, or Waterfall',
            icon: Users,
          },
        ]}
      />
    </div>
  )
}
