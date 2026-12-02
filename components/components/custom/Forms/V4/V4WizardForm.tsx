'use client'

import React, { useReducer, useActionState, startTransition, useEffect } from 'react'
import { applyServerErrors } from '@/lib/forms/server-errors'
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

/** Which wizard step owns each top-level field (used to jump to server errors). */
const STEP_OF_FIELD: Record<string, number> = {
  firstName: 1, lastName: 1, email: 1, role: 1,
  hasWorkExperience: 2, skills: 2, currentCompany: 2, yearsExperience: 2,
  githubUrl: 3, primaryStack: 3, portfolioUrl: 3, designTool: 3, teamSize: 3, managementStyle: 3,
}

function fieldsForStep(
  step: number,
  getValues: ReturnType<typeof useForm<V4FormValues>>['getValues']
): FieldPath<V4FormValues>[] {
  if (step === 1) return ['firstName', 'lastName', 'email', 'role']
  if (step === 2) {
    const fields: FieldPath<V4FormValues>[] = ['hasWorkExperience', 'skills']
    if (getValues('hasWorkExperience')) fields.push('currentCompany', 'yearsExperience')
    return fields
  }
  if (step === 3) {
    const role = getValues('role')
    if (role === 'developer') return ['githubUrl', 'primaryStack'] as FieldPath<V4FormValues>[]
    if (role === 'designer') return ['portfolioUrl', 'designTool'] as FieldPath<V4FormValues>[]
    if (role === 'manager') return ['teamSize', 'managementStyle'] as FieldPath<V4FormValues>[]
  }
  return []
}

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

  const { trigger, handleSubmit, setError } = methods

  // 4b. Server errors (server-side Zod or .NET 422) → the matching inputs.
  //     Jump back to the first step that contains an invalid field.
  useEffect(() => {
    if (!serverResult?.errors) return
    const { applied } = applyServerErrors(setError, serverResult.errors, { focus: false })
    const firstStep = applied
      .map((path) => STEP_OF_FIELD[path.split('.')[0] ?? ''])
      .filter((step): step is number => step !== undefined)
      .sort((a, b) => a - b)[0]
    if (firstStep && firstStep !== state.currentStep) {
      dispatch({ type: 'GO_TO_STEP', payload: firstStep })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per server response
  }, [serverResult])

  // 4. Step Validation Guards before advancing
  const handleNextStep = async () => {
    const fieldsToValidate = fieldsForStep(state.currentStep, methods.getValues)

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
