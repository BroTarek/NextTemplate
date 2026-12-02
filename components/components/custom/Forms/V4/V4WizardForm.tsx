'use client'

import React, { useReducer, useActionState, startTransition } from 'react'
import { useForm, FormProvider, FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { v4FormSchema, V4FormValues, defaultV4FormValues } from './schema'
import { submitV4ApplicantForm } from './actions'
import { wizardReducer, initialWizardState } from './wizardReducer'
import { V4WizardHeader } from './components/V4WizardHeader'
import { V4WizardProgress, StepItem } from './components/V4WizardProgress'
import { V4WizardNavigation } from './components/V4WizardNavigation'
import { Step1PersonalDetails } from './steps/Step1PersonalDetails'
import { Step2ExperienceSkills } from './steps/Step2ExperienceSkills'
import { Step3RoleSpecificDetails } from './steps/Step3RoleSpecificDetails'
import { Step4ReviewSubmit } from './steps/Step4ReviewSubmit'
import { User, Sparkles, Layers, CheckCircle2 } from 'lucide-react'

export function V4WizardForm() {
  // 1. Wizard Step Navigation State Machine via useReducer
  const [state, dispatch] = useReducer(wizardReducer, initialWizardState)

  // 2. React 19 Server Action State via useActionState
  const [serverResult, formAction, isPending] = useActionState(
    submitV4ApplicantForm,
    null
  )

  // 3. React Hook Form with Zod Schema Resolver
  const methods = useForm<V4FormValues>({
    resolver: zodResolver(v4FormSchema),
    defaultValues: defaultV4FormValues,
    mode: 'onChange',
  })

  const { trigger, handleSubmit } = methods

  // 4. Step Validation Guards before advancing
  const handleNextStep = async () => {
    let fieldsToValidate: FieldPath<V4FormValues>[] = []

    if (state.currentStep === 1) {
      fieldsToValidate = ['firstName', 'lastName', 'email', 'role']
    } else if (state.currentStep === 2) {
      fieldsToValidate = ['hasWorkExperience', 'skills']
      if (methods.getValues('hasWorkExperience')) {
        fieldsToValidate.push('currentCompany', 'yearsExperience')
      }
    } else if (state.currentStep === 3) {
      const role = methods.getValues('role')
      if (role === 'developer') fieldsToValidate = ['githubUrl', 'primaryStack']
      else if (role === 'designer') fieldsToValidate = ['portfolioUrl', 'designTool']
      else if (role === 'manager') fieldsToValidate = ['teamSize', 'managementStyle']
    }

    const isStepValid = await trigger(fieldsToValidate)
    if (isStepValid) {
      dispatch({ type: 'NEXT_STEP' })
    }
  }

  // 5. Server Action Submission Handler using useActionState + startTransition
  const handleServerActionSubmit = (data: V4FormValues) => {
    startTransition(() => {
      formAction(data)
    })
  }

  const stepsList: StepItem[] = [
    { number: 1, title: 'Personal Info', icon: User },
    { number: 2, title: 'Experience & Skills', icon: Sparkles },
    { number: 3, title: 'Role Specific', icon: Layers },
    { number: 4, title: 'Review & Submit', icon: CheckCircle2 },
  ]

  const handleReset = () => {
    methods.reset(defaultV4FormValues)
    dispatch({ type: 'RESET_WIZARD' })
  }

  return (
    <FormProvider {...methods}>
      <div className="w-full max-w-2xl mx-auto bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl flex flex-col">
        {/* Top Header Component */}
        <V4WizardHeader
          currentStep={state.currentStep}
          totalSteps={state.totalSteps}
          onReset={handleReset}
        />

        {/* Step Progress Tracker Component */}
        <V4WizardProgress
          steps={stepsList}
          currentStep={state.currentStep}
          maxStepReached={state.maxStepReached}
          onGoToStep={(stepNum) => dispatch({ type: 'GO_TO_STEP', payload: stepNum })}
        />

        {/* Form Body Step Content */}
        <div className="p-6 flex-1 min-h-[380px]">
          {state.currentStep === 1 && <Step1PersonalDetails />}
          {state.currentStep === 2 && <Step2ExperienceSkills />}
          {state.currentStep === 3 && <Step3RoleSpecificDetails />}
          {state.currentStep === 4 && (
            <Step4ReviewSubmit
              isSubmitting={isPending}
              submitResult={serverResult}
              onSubmit={handleSubmit(handleServerActionSubmit)}
            />
          )}
        </div>

        {/* Footer Navigation Component */}
        <V4WizardNavigation
          currentStep={state.currentStep}
          onPrev={() => dispatch({ type: 'PREV_STEP' })}
          onNext={handleNextStep}
        />
      </div>
    </FormProvider>
  )
}

export default V4WizardForm
