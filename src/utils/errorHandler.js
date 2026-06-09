import { ElMessage, ElNotification } from 'element-plus'
import toastr from 'toastr'

const fallbackMessage = 'Something went wrong'

const stringifyMessage = (value) => {
  if (value === null || value === undefined || value === '') return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return value.map(stringifyMessage).filter(Boolean).join('\n')
  if (typeof value === 'object') {
    if (value.message) return stringifyMessage(value.message)
    if (value.errorMessage) return stringifyMessage(value.errorMessage)
    if (value.title) return stringifyMessage(value.title)
    return Object.values(value).map(stringifyMessage).filter(Boolean).join('\n')
  }
  return ''
}

const flattenValidation = (value) => {
  if (!value) return ''

  if (Array.isArray(value)) {
    return value
      .map((item) => stringifyMessage(item))
      .filter(Boolean)
      .join('\n')
  }

  if (typeof value === 'object') {
    return Object.entries(value)
      .flatMap(([key, messages]) => {
        const text = stringifyMessage(messages)
        if (!text) return []
        return text.split('\n').map((message) => {
          const readableKey = String(key)
            .replace(/^createdTo\./i, '')
            .replace(/\[(\d+)\]/g, '.$1')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
          return `${readableKey}: ${message}`
        })
      })
      .filter(Boolean)
      .join('\n')
  }

  return stringifyMessage(value)
}

export function getApiErrorData(error) {
  return error?.response?.data || {}
}

export function getApiErrorContext(error) {
  const config = error?.config || {}
  const baseURL = config.baseURL || ''
  const url = config.url || ''
  const requestUrl = `${baseURL}/${url}`.replace(/([^:]\/)\/+/g, '$1')

  return {
    method: config.method?.toUpperCase() || '',
    url: requestUrl,
    status: error?.response?.status || null,
    params: config.params || null,
    payload: config.data || null,
    response: error?.response?.data || null,
  }
}

export function getApiValidationErrors(error) {
  const data = getApiErrorData(error)
  return data.validationErrors || data.errors || data.Errors || null
}

export function getApiErrorMessage(error, fallback = fallbackMessage) {
  const data = getApiErrorData(error)

  if (!data || !Object.keys(data).length) {
    return error?.message || fallback
  }

  const validationText = flattenValidation(data.validationErrors || data.errors || data.Errors)
  const primaryMessage = stringifyMessage(data.message || data.Message || data.error || data.Error || data.title || data.Title || data.detail || data.Detail)

  return [primaryMessage, validationText].filter(Boolean).join('\n') || fallback
}

export function showApiError(error, fallback = fallbackMessage, options = {}) {
  const message = getApiErrorMessage(error, fallback)
  const htmlMessage = message.replace(/\n/g, '<br>')
  const title = options.title || 'Error'

  if (options.notification) {
    ElNotification.error({
      title,
      dangerouslyUseHTMLString: true,
      message: htmlMessage,
      duration: options.duration ?? 6000,
    })
  } else {
    toastr.error(htmlMessage, title, {
      closeButton: true,
      timeOut: options.duration ?? 7000,
      extendedTimeOut: 3000,
    })
  }

  if (options.elementMessage !== false) {
    ElMessage.error(message.split('\n')[0] || fallback)
  }

  return message
}

export function showApiSuccess(message, options = {}) {
  const title = options.title || 'Success'
  toastr.success(message, title)
  if (options.elementMessage !== false) ElMessage.success(message)
}
