"use client"

import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { AuthShell } from "@/components/auth/auth-shell"
import { LoginForm } from "@/components/auth/login-form"
import { SignupForm } from "@/components/auth/signup-form"
import { useLoginMutation, useRegisterMutation } from "@/hooks/use-auth-api"
import { getApiErrorMessage } from "@/api/client"
import { ROLE, type AuthResponse, type Role } from "@/api/auth/interface"
import { getAccessTokenExpiresAt } from "@/lib/auth-token"
import type {
  LoginFormValues,
  RegisterFormValues,
} from "@/lib/validations/auth"

interface AuthPageProps {
  mode: "login" | "signup"
}

export default function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedRole = normalizeRole(searchParams.get("role"))

  function normalizeRole(value: string | null): Role {
    return value === ROLE.ADMIN ? ROLE.ADMIN : ROLE.USER
  }

  async function startSession(data: AuthResponse) {
    const result = await signIn("credentials", {
      accessToken: data.accessToken,
      accessTokenExpiresAt: getAccessTokenExpiresAt(data.expiresIn),
      redirect: false,
    })

    if (result?.error) {
      toast.error("Could not start your session.")
      return
    }

    router.push(data.user.role === ROLE.ADMIN ? "/admin" : "/home")
  }

  const loginMutation = useLoginMutation(selectedRole, async (data) => {
    await startSession(data)
  })

  const registerMutation = useRegisterMutation(selectedRole, async (data) => {
    await startSession(data)
  })

  function handleLogin(values: LoginFormValues) {
    loginMutation.mutate(values, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  function handleSignup(values: RegisterFormValues) {
    registerMutation.mutate(values, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  return (
    <AuthShell>
      {mode === "login" ? (
        <LoginForm
          isLoading={loginMutation.isPending}
          selectedRole={selectedRole}
          onSubmit={handleLogin}
        />
      ) : (
        <SignupForm
          isLoading={registerMutation.isPending}
          selectedRole={selectedRole}
          onSubmit={handleSignup}
        />
      )}
    </AuthShell>
  )
}
