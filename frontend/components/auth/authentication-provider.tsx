"use client"

import { type ReactNode, useEffect, useLayoutEffect } from "react"
import { signOut, useSession } from "next-auth/react"

import { setApiAccessToken } from "@/api/client"
import { ROLE } from "@/api/auth/interface"
import {
  isAccessTokenExpired,
  SESSION_EXPIRED_NOTICE,
} from "@/lib/auth-token"

const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

interface AuthenticationProviderProps {
  children: ReactNode
}

export function AuthenticationProvider({
  children,
}: AuthenticationProviderProps) {
  const { data: session, status } = useSession()
  const accessToken =
    status === "authenticated" ? session.accessToken : undefined
  const accessTokenExpiresAt =
    status === "authenticated" ? session.accessTokenExpiresAt : undefined
  const role = status === "authenticated" ? session.user.role : ROLE.USER

  useBrowserLayoutEffect(() => {
    setApiAccessToken(accessToken)

    return () => {
      setApiAccessToken(undefined)
    }
  }, [accessToken])

  useEffect(() => {
    if (status !== "authenticated") {
      return
    }

    const callbackUrl = `/login?role=${role}&notice=${SESSION_EXPIRED_NOTICE}`
    const expiresAt = accessTokenExpiresAt

    if (
      !accessToken ||
      typeof expiresAt !== "number" ||
      isAccessTokenExpired(expiresAt)
    ) {
      setApiAccessToken(undefined)
      void signOut({ callbackUrl })
      return
    }

    const timeout = window.setTimeout(() => {
      setApiAccessToken(undefined)
      void signOut({ callbackUrl })
    }, expiresAt - Date.now())

    return () => {
      window.clearTimeout(timeout)
    }
  }, [accessToken, accessTokenExpiresAt, role, status])

  if (status === "loading") {
    return null
  }

  return children
}
