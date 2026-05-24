export interface PaginationParams {
  page?: number
  limit?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  totalPage: number
  totalCount: number
}

export interface ApiResponse<T> {
  data: T
  meta?: PaginationMeta
}

export interface ApiErrorDetail {
  statusCode: number
  error: string
  message: string | string[]
  path: string
  method: string
  timestamp: string
}

export interface ApiErrorResponse {
  data: null
  meta?: never
  error: ApiErrorDetail
}
