export interface HttpClientOptions {
  timeoutMs?: number
  retries?: number
  headers?: Record<string, string>
}

export class ExternalApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code: 'TIMEOUT' | 'SERVER_ERROR' | 'NETWORK' | 'CLIENT_ERROR' = 'NETWORK'
  ) {
    super(message)
    this.name = 'ExternalApiError'
  }
}

export async function fetchWithRetry(
  url: string,
  options: RequestInit & HttpClientOptions = {}
): Promise<Response> {
  const { timeoutMs = 5000, retries = 2, headers = {}, ...fetchOptions } = options

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: { 'Content-Type': 'application/json', ...headers },
        signal: controller.signal,
      })

      clearTimeout(timeout)

      if (response.status >= 500) {
        throw new ExternalApiError(
          `Server error: ${response.status}`,
          response.status,
          'SERVER_ERROR'
        )
      }

      return response
    } catch (error) {
      clearTimeout(timeout)

      if (error instanceof ExternalApiError) {
        lastError = error
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
          continue
        }
        throw error
      }

      if (error instanceof Error && error.name === 'AbortError') {
        lastError = new ExternalApiError('Request timeout', undefined, 'TIMEOUT')
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
          continue
        }
        throw lastError
      }

      lastError = error instanceof Error ? error : new Error(String(error))
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
        continue
      }
    }
  }

  throw lastError ?? new ExternalApiError('Unknown error', undefined, 'NETWORK')
}
