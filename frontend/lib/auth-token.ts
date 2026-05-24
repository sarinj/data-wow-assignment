export const SESSION_EXPIRED_NOTICE = "session-expired"

export function getAccessTokenExpiresAt(expiresInSeconds: number) {
  return Date.now() + expiresInSeconds * 1000
}

export function isAccessTokenExpired(expiresAt?: number) {
  return typeof expiresAt !== "number" || expiresAt <= Date.now()
}
