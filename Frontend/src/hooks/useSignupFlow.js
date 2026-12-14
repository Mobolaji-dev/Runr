import { useContext } from 'react'
import { SignupFlowContext } from '../components/onboarding/SignupFlowContext.js'

/**
 * Hook for reading and updating in-memory multi-step sign-up state.
 */
export function useSignupFlow() {
  const context = useContext(SignupFlowContext)

  if (!context) {
    throw new Error('useSignupFlow must be used within a SignupFlowProvider')
  }

  return context
}
