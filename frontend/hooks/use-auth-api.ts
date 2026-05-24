"use client"

import { useMutation, useQuery } from "@tanstack/react-query"

import {
  loginRequest,
  meRequest,
  registerRequest,
  switchRoleRequest,
} from "@/api/auth/auth.api"
import type { AuthResponse, AuthUser, Role } from "@/api/auth/interface"
import type {
  LoginFormValues,
  RegisterFormValues,
} from "@/lib/validations/auth"

export const authQueryKeys = {
  me: ["auth", "me"] as const,
}

export function useLoginMutation(
  role?: Role,
  onSuccess?: (
    data: AuthResponse,
    values: LoginFormValues,
  ) => void | Promise<void>,
) {
  return useMutation({
    mutationFn: (values: LoginFormValues) =>
      loginRequest(values.email, values.password, role),
    onSuccess,
  })
}

export function useRegisterMutation(
  role?: Role,
  onSuccess?: (
    data: AuthResponse,
    values: RegisterFormValues,
  ) => void | Promise<void>,
) {
  return useMutation({
    mutationFn: (values: RegisterFormValues) =>
      registerRequest(values.fullName, values.email, values.password, role),
    onSuccess,
  })
}

export function useSwitchRoleMutation(
  onSuccess?: (data: AuthResponse, role: Role) => void | Promise<void>,
) {
  return useMutation({
    mutationFn: (role: Role) => switchRoleRequest(role),
    onSuccess,
  })
}

export function useMeQuery() {
  return useQuery<AuthUser>({
    queryKey: authQueryKeys.me,
    queryFn: () => meRequest(),
  })
}
