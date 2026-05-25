"use client"

import type { ComponentType } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeftRightIcon,
  HistoryIcon,
  HomeIcon,
  LogOutIcon,
  type LucideProps,
} from "lucide-react"
import { signOut } from "next-auth/react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import { ROLE } from "@/api/auth/interface"
import { useRoleSwitch } from "@/hooks/use-role-switch"

const NAV_ITEMS: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Home",
    icon: HomeIcon,
    isActive: (pathname) => pathname === "/admin",
  },
  {
    href: "/admin/history",
    label: "History",
    icon: HistoryIcon,
    isActive: (pathname) => pathname.startsWith("/admin/history"),
  },
]

interface AdminNavItem {
  href: string
  label: string
  icon: ComponentType<LucideProps>
  isActive: (pathname: string) => boolean
}

export function AdminSidebar() {
  const pathname = usePathname()
  const { switchRole, isSwitching, switchingRole } = useRoleSwitch()
  const isSwitchingToUser = isSwitching && switchingRole === ROLE.USER

  function handleSwitchToUser() {
    switchRole(ROLE.USER)
  }

  function handleLogout() {
    void signOut({ callbackUrl: "/" })
  }

  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-8 pb-5 md:px-5 md:pt-14.5 md:pb-7">
        <h1 className="text-[40px] font-semibold leading-none text-foreground md:text-[30px]">
          Admin
        </h1>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <AdminNavLink
                  key={item.href}
                  item={item}
                  isActive={item.isActive(pathname)}
                />
              ))}

              <SidebarMenuItem>
                <SidebarMenuButton
                  type="button"
                  size="lg"
                  className="h-12 hover:cursor-pointer rounded-[5px] px-3 text-base font-normal sm:text-lg md:h-13.5 md:text-xl"
                  disabled={isSwitchingToUser}
                  onClick={handleSwitchToUser}
                >
                  {isSwitchingToUser ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <ArrowLeftRightIcon data-icon="inline-start" />
                  )}
                  <span>Switch to user</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              size="lg"
              className="h-12 cursor-pointer rounded-[5px] px-3 text-base font-normal sm:text-lg md:h-13.5 md:text-xl"
              onClick={handleLogout}
            >
              <LogOutIcon data-icon="inline-start" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function AdminNavLink({
  item,
  isActive,
}: {
  item: AdminNavItem
  isActive: boolean
}) {
  const Icon = item.icon

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={
          <Link href={item.href} aria-current={isActive ? "page" : undefined} />
        }
        isActive={isActive}
        size="lg"
        className="h-12 rounded-[5px] px-3 text-base font-normal sm:text-lg md:h-13.5 md:text-xl"
      >
        <Icon aria-hidden />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
