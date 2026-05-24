"use client"

import { useQueryClient } from "@tanstack/react-query"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/api/client"
import { ROLE, type Role } from "@/api/auth/interface"
import { useSwitchRoleMutation } from "@/hooks/use-auth-api"
import { getAccessTokenExpiresAt } from "@/lib/auth-token"

export function useRoleSwitch() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const mutation = useSwitchRoleMutation(async (data, role) => {
    const result = await signIn("credentials", {
      accessToken: data.accessToken,
      accessTokenExpiresAt: getAccessTokenExpiresAt(data.expiresIn),
      redirect: false,
    })

    if (result?.error) {
      toast.error("Could not switch roles.")
      return
    }

    queryClient.clear()
    router.push(role === ROLE.ADMIN ? "/admin" : "/home")
    router.refresh()
  })

  function switchRole(role: Role) {
    mutation.mutate(role, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  return {
    switchRole,
    isSwitching: mutation.isPending,
    switchingRole: mutation.variables,
  }
}
