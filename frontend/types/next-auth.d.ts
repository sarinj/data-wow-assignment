import type { DefaultSession } from "next-auth"

import type { Role } from "@/api/auth/interface"

declare module "next-auth" {
  interface Session {
    accessToken?: string
    accessTokenExpiresAt?: number
    user: {
      id: string
      fullName: string
      role: Role
      availableRoles: Role[]
    } & DefaultSession["user"]
  }

  interface User {
    fullName: string
    role: Role
    availableRoles: Role[]
    accessToken?: string
    accessTokenExpiresAt?: number
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    fullName?: string
    role?: Role
    availableRoles?: Role[]
    accessToken?: string
    accessTokenExpiresAt?: number
  }
}
