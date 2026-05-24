export enum ROLE {
  ADMIN = "ADMIN",
  USER = "USER",
}

export type Role = ROLE

export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: Role
  availableRoles: Role[]
}

export interface AuthResponse {
  accessToken: string
  tokenType: "Bearer"
  expiresIn: number
  user: AuthUser
}
