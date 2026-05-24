import { apiClient, authConfig, unwrapApiData } from "@/api/client"
import type { ApiResponse } from "@/api/types"
import type { AuthResponse, AuthUser, Role } from "@/api/auth/interface"

export async function loginRequest(
  email: string,
  password: string,
  role?: Role,
): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    {
      email,
      password,
      role,
    },
  )

  return unwrapApiData(response)
}

export async function registerRequest(
  fullName: string,
  email: string,
  password: string,
  role?: Role,
): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/register",
    {
      fullName,
      email,
      password,
      role,
    },
  )

  return unwrapApiData(response)
}

export async function switchRoleRequest(role: Role): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/switch-role",
    { role },
  )

  return unwrapApiData(response)
}

export async function meRequest(accessToken?: string): Promise<AuthUser> {
  const response = await apiClient.get<ApiResponse<AuthUser>>(
    "/auth/me",
    authConfig(accessToken),
  )

  return unwrapApiData(response)
}
