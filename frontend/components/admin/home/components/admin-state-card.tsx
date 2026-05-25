import type { ReactNode } from "react"

import { Card, CardContent } from "@/components/ui/card"

export function AdminStateCard({ children }: { children: ReactNode }) {
  return (
    <Card className="rounded-[5px] border border-panel-border py-0 shadow-none ring-0">
      <CardContent className="px-4 py-6 text-base text-muted-foreground sm:px-6 sm:text-lg md:px-[30px] md:py-8 md:text-xl">
        {children}
      </CardContent>
    </Card>
  )
}
