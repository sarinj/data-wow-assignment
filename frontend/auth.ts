import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { z } from "zod"

import { loginRequest, meRequest } from "@/api/auth/auth.api"
import { ROLE, type AuthUser, type Role } from "@/api/auth/interface"
import {
  getAccessTokenExpiresAt,
  isAccessTokenExpired,
} from "@/lib/auth-token"

const credentialsSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(1).optional(),
  accessToken: z.string().min(1).optional(),
  accessTokenExpiresAt: z.coerce.number().int().positive().optional(),
})

type BackendSessionUser = AuthUser & {
  accessToken?: string
  accessTokenExpiresAt?: number
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        accessToken: { label: "Access token", type: "text" },
        accessTokenExpiresAt: { label: "Access token expires at", type: "text" },
      },
      authorize: async (credentials) => {
        const parsedCredentials = credentialsSchema.safeParse(credentials)

        if (!parsedCredentials.success) {
          return null
        }

        try {
          if (parsedCredentials.data.accessToken) {
            if (
              isAccessTokenExpired(parsedCredentials.data.accessTokenExpiresAt)
            ) {
              return null
            }

            const user = await meRequest(parsedCredentials.data.accessToken)

            return {
              ...user,
              accessToken: parsedCredentials.data.accessToken,
              accessTokenExpiresAt:
                parsedCredentials.data.accessTokenExpiresAt,
            }
          }

          const { email, password } = parsedCredentials.data

          if (!email || !password) {
            return null
          }

          const response = await loginRequest(email, password)

          return {
            ...response.user,
            accessToken: response.accessToken,
            accessTokenExpiresAt: getAccessTokenExpiresAt(response.expiresIn),
          }
        } catch {
          return null
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      const backendUser = user as BackendSessionUser | undefined

      if (backendUser) {
        token.id = backendUser.id
        token.fullName = backendUser.fullName
        token.email = backendUser.email
        token.role = backendUser.role
        token.availableRoles = backendUser.availableRoles
        token.accessToken = backendUser.accessToken
        token.accessTokenExpiresAt = backendUser.accessTokenExpiresAt
      }

      const accessTokenExpiresAt =
        typeof token.accessTokenExpiresAt === "number"
          ? token.accessTokenExpiresAt
          : undefined

      if (isAccessTokenExpired(accessTokenExpiresAt)) {
        token.accessToken = undefined
      }

      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : ""
        session.user.fullName =
          typeof token.fullName === "string" ? token.fullName : ""
        session.user.name =
          typeof token.fullName === "string" ? token.fullName : session.user.name
        session.user.email = typeof token.email === "string" ? token.email : ""
        session.user.role = token.role === ROLE.ADMIN ? ROLE.ADMIN : ROLE.USER
        session.user.availableRoles = normalizeAvailableRoles(
          token.availableRoles,
        )
      }

      session.accessToken =
        typeof token.accessToken === "string" ? token.accessToken : undefined
      session.accessTokenExpiresAt =
        typeof token.accessTokenExpiresAt === "number"
          ? token.accessTokenExpiresAt
          : undefined

      return session
    },
  },
})

function normalizeAvailableRoles(value: unknown): Role[] {
  if (!Array.isArray(value)) {
    return [ROLE.USER, ROLE.ADMIN]
  }

  const roles = value.filter((role): role is Role =>
    role === ROLE.USER || role === ROLE.ADMIN,
  )

  return roles.length ? roles : [ROLE.USER, ROLE.ADMIN]
}
