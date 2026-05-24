import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { ROLE, type Role } from "@/api/auth/interface"
import {
  isAccessTokenExpired,
  SESSION_EXPIRED_NOTICE,
} from "@/lib/auth-token"

const ROLE_HOME: Record<Role, string> = {
  [ROLE.ADMIN]: "/admin",
  [ROLE.USER]: "/home",
}

export const proxy = auth((request) => {
  const { pathname } = request.nextUrl
  const session = request.auth
  const requiredRole = getRequiredRole(pathname)
  const hasActiveAccessToken =
    Boolean(session?.accessToken) &&
    !isAccessTokenExpired(session?.accessTokenExpiresAt)
  const hasExpiredSession = Boolean(session) && !hasActiveAccessToken

  if (requiredRole) {
    if (!session || !hasActiveAccessToken) {
      return redirectToLogin(
        request.url,
        requiredRole,
        hasExpiredSession ? SESSION_EXPIRED_NOTICE : undefined,
      )
    }

    if (session.user.role !== requiredRole) {
      return NextResponse.redirect(
        new URL(ROLE_HOME[session.user.role], request.url),
      )
    }

    return NextResponse.next()
  }

  if (
    session &&
    hasActiveAccessToken &&
    (pathname === "/" || isAuthPage(pathname))
  ) {
    return NextResponse.redirect(
      new URL(ROLE_HOME[session.user.role], request.url),
    )
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}

function getRequiredRole(pathname: string): Role | null {
  if (pathname.startsWith("/admin")) {
    return ROLE.ADMIN
  }

  if (pathname.startsWith("/home")) {
    return ROLE.USER
  }

  return null
}

function isAuthPage(pathname: string) {
  return pathname === "/login" || pathname === "/signup"
}

function redirectToLogin(requestUrl: string, role: Role, notice?: string) {
  const url = new URL("/login", requestUrl)
  url.searchParams.set("role", role)

  if (notice) {
    url.searchParams.set("notice", notice)
  }

  return NextResponse.redirect(url)
}
