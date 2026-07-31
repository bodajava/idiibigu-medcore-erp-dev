/**
 * Sanctum SPA API client for the Laravel backend.
 * Uses cookie-based session authentication via the Next.js BFF proxy.
 */

const API_BASE = process.env.NEXT_PUBLIC_LARAVEL_API_URL ?? 'http://localhost:8000'

export interface ApiError {
  code: string
  message: string
  details: Record<string, unknown>
}

export interface ApiSuccessResponse<T> {
  success: true
  data: T
  error: null
  meta: {
    timestamp: string
    requestId: string
  }
}

export interface ApiErrorResponse {
  success: false
  data: null
  error: ApiError
  meta: {
    timestamp: string
    requestId: string
  }
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse

class SanctumClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    method: string,
    path: string,
    body?: Record<string, unknown>,
    options?: RequestInit,
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}/api/v1${path}`

    const init: RequestInit = {
      method,
      credentials: 'include',
      ...options,
    }

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    }
    if (options?.headers !== undefined) {
      Object.assign(headers, options.headers)
    }
    init.headers = headers

    if (body !== undefined) {
      init.body = JSON.stringify(body)
    }

    const res = await fetch(url, init)

    const json = await res.json()
    return json as ApiResponse<T>
  }

  async getCsrfCookie(): Promise<void> {
    await fetch(`${this.baseUrl}/sanctum/csrf-cookie`, {
      credentials: 'include',
    })
  }

  async get<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, undefined, options)
  }

  async post<T>(path: string, body?: Record<string, unknown>, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body, options)
  }

  async put<T>(path: string, body?: Record<string, unknown>, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', path, body, options)
  }

  async delete<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path, undefined, options)
  }
}

export const sanctumClient = new SanctumClient()
