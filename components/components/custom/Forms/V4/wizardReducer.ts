import { ServerActionResult } from './actions'

export interface WizardState {
  currentStep: number
  totalSteps: number
  maxStepReached: number
  isSubmitting: boolean
  submitResult: ServerActionResult | null
}

export type WizardAction =
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'GO_TO_STEP'; payload: number }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS'; payload: ServerActionResult }
  | { type: 'SUBMIT_ERROR'; payload: ServerActionResult }
  | { type: 'RESET_WIZARD' }

export const initialWizardState: WizardState = {
  currentStep: 1,
  totalSteps: 4,
  maxStepReached: 1,
  isSubmitting: false,
  submitResult: null,
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'NEXT_STEP': {
      const next = Math.min(state.currentStep + 1, state.totalSteps)
      return {
        ...state,
        currentStep: next,
        maxStepReached: Math.max(state.maxStepReached, next),
      }
    }
    case 'PREV_STEP': {
      const prev = Math.max(state.currentStep - 1, 1)
      return {
        ...state,
        currentStep: prev,
      }
    }
    case 'GO_TO_STEP': {
      const target = Math.max(1, Math.min(action.payload, state.totalSteps))
      // Can only navigate back or to previously reached step
      if (target <= state.maxStepReached) {
        return { ...state, currentStep: target }
      }
      return state
    }
    case 'SUBMIT_START':
      return {
        ...state,
        isSubmitting: true,
        submitResult: null,
      }
    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        isSubmitting: false,
        submitResult: action.payload,
      }
    case 'SUBMIT_ERROR':
      return {
        ...state,
        isSubmitting: false,
        submitResult: action.payload,
      }
    case 'RESET_WIZARD':
      return initialWizardState
    default:
      return state
  }
}
