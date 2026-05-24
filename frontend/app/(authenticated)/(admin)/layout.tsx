import type { CSSProperties, ReactNode } from "react"

import { AdminSidebar } from "@/components/admin/components/admin-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      className="bg-access-page"
      style={{ "--sidebar-width": "240px" } as CSSProperties}
    >
      <AdminSidebar />
      <SidebarInset className="min-w-0 bg-access-page">
        <div className="sticky top-0 z-30 flex h-14 items-center border-b border-border bg-access-page px-4 md:hidden">
          <SidebarTrigger />
          <span className="ml-3 text-lg font-bold text-foreground">Admin</span>
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
