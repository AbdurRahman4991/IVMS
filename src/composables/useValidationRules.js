export function useValidationRules() {
  const required = (message = 'This field is required') => ({
    required: true,
    message,
    trigger: 'blur'
  })

  const selectRequired = (message = 'Please select') => ({
    required: true,
    message,
    trigger: 'change'
  })

  return {
    required,
    selectRequired
  }
}