export type ReservationStatus = "RESERVED" | "CANCELLED"
export type ReservationLogAction = "RESERVE" | "CANCEL"

export interface Reservation {
  id: string
  userId: string
  concertId: string
  status: ReservationStatus
  userEmail?: string
  userFullName?: string
  concertName?: string
  createdAt: string
  updatedAt: string
  cancelledAt?: string | null
}

export interface ReservationLog {
  id: string
  reservationId: string
  userId: string
  concertId: string
  userFullName: string
  userEmail: string
  concertName: string
  action: ReservationLogAction
  createdAt: string
}
