import { useCallback, useMemo, useState } from 'react'
import { SignupFlowContext, STEP_COUNT } from './SignupFlowContext.js'

const INITIAL_SIGNUP_VALUES = {
  email: '',
  password: '',
  fullName: '',
  phone: '',
}

/**
 * Holds multi-step sign-up values strictly in React memory.
 * Values (especially passwords) are never persisted to localStorage or sessionStorage.
 */
function SignupFlowProvider({ children }) {
  const [values, setValues] = useState(INITIAL_SIGNUP_VALUES)

  const setField = useCallback((field, value) => {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }))
  }, [])

  const resetFlow = useCallback(() => {
    setValues(INITIAL_SIGNUP_VALUES)
  }, [])

  const contextValue = useMemo(
    () => ({
      stepCount: STEP_COUNT,
      values,
      setField,
      resetFlow,
    }),
    [values, setField, resetFlow],
  )

  return (
    <SignupFlowContext.Provider value={contextValue}>
      {children}
    </SignupFlowContext.Provider>
  )
}

export default SignupFlowProvider
