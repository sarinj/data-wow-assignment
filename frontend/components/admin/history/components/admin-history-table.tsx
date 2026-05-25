import type {
  ReservationLog,
  ReservationLogAction,
} from "@/api/reservation/interface"

interface AdminHistoryTableProps {
  logs: ReservationLog[]
  isError: boolean
  isLoading: boolean
}

export function AdminHistoryTable({
  logs,
  isError,
  isLoading,
}: AdminHistoryTableProps) {
  return (
    <table className="w-full min-w-190 border-collapse text-left text-base text-foreground">
      <thead>
        <tr>
          <HistoryHeader>Date time</HistoryHeader>
          <HistoryHeader>Username</HistoryHeader>
          <HistoryHeader>Concert name</HistoryHeader>
          <HistoryHeader>Action</HistoryHeader>
        </tr>
      </thead>
      <tbody>
        {isLoading ? (
          <HistoryStateRow>Loading history...</HistoryStateRow>
        ) : isError ? (
          <HistoryStateRow>
            Could not load reservation history. Please refresh and try again.
          </HistoryStateRow>
        ) : logs.length ? (
          logs.map((log) => <HistoryLogRow key={log.id} log={log} />)
        ) : (
          <HistoryStateRow>No reservation history yet.</HistoryStateRow>
        )}
      </tbody>
    </table>
  )
}

function HistoryLogRow({ log }: { log: ReservationLog }) {
  return (
    <tr className="text-[16px]">
      <HistoryCell>{formatDateTime(log.createdAt)}</HistoryCell>
      <HistoryCell>
        {log.userFullName || log.userEmail || log.userId}
      </HistoryCell>
      <HistoryCell>{log.concertName || log.concertId}</HistoryCell>
      <HistoryCell>{formatAction(log.action)}</HistoryCell>
    </tr>
  )
}

function HistoryHeader({ children }: { children: string }) {
  return (
    <th className="h-10 border-r border-b border-table-border px-2.5 font-semibold text-[20px] last:border-r-0">
      {children}
    </th>
  )
}

function HistoryCell({ children }: { children: string }) {
  return (
    <td className="h-8.75 border-r border-b border-table-border px-2.5 align-middle last:border-r-0">
      {children}
    </td>
  )
}

function HistoryStateRow({ children }: { children: string }) {
  return (
    <tr>
      <td
        colSpan={4}
        className="h-13 border-b border-table-border px-2.5 text-muted-foreground"
      >
        {children}
      </td>
    </tr>
  )
}

function formatDateTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "-"
  }

  const day = padDatePart(date.getDate())
  const month = padDatePart(date.getMonth() + 1)
  const year = date.getFullYear()
  const hours = padDatePart(date.getHours())
  const minutes = padDatePart(date.getMinutes())
  const seconds = padDatePart(date.getSeconds())

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`
}

function formatAction(action: ReservationLogAction) {
  return action === "CANCEL" ? "Cancel" : "Reserve"
}

function padDatePart(value: number) {
  return value.toString().padStart(2, "0")
}
