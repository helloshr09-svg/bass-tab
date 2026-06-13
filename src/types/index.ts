// 공통 유틸리티 타입
export type Nullable<T> = T | null
export type Optional<T> = T | undefined

// API 응답 래퍼
export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

// 페이지네이션
export interface Pagination {
  page: number
  pageSize: number
  total: number
}
