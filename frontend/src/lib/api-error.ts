export function extractApiError(json: unknown): string | undefined {
  if (json && typeof json === 'object' && 'error' in json) {
    const err = (json as { error?: { message?: unknown } }).error
    if (err && typeof err.message === 'string') {
      return err.message
    }
  }
  return undefined
}
