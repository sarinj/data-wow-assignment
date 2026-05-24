import axios, { AxiosError, type AxiosRequestConfig } from "axios"

import type { ApiErrorResponse, ApiResponse } from "@/api/types"

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api",
  headers: {
    "Content-Type": "application/json",
  },
})

let apiAccessToken: string | undefined

export function setApiAccessToken(accessToken?: string) {
  apiAccessToken = accessToken
}

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined" && apiAccessToken) {
    config.headers.Authorization = `Bearer ${apiAccessToken}`
  }

  return config
})

export function authConfig(accessToken?: string): AxiosRequestConfig {
  return accessToken
    ? {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    : {}
}

export function unwrapApiData<T>(response: { data: ApiResponse<T> }): T {
  return response.data.data
}

export function unwrapApiMeta<T>(response: { data: ApiResponse<T> }) {
  return response.data.meta
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return normalizeAxiosError(error)
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Something went wrong. Please try again."
}

function normalizeAxiosError(error: AxiosError<ApiErrorResponse>): string {
  const message = error.response?.data?.error?.message

  if (Array.isArray(message)) {
    return message.join(", ")
  }

  return message ?? error.message
}
