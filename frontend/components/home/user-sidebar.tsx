"use client"

import { ArrowLeftRightIcon, HomeIcon, LogOutIcon } from "lucide-react"
import Link from "next/link"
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

export function UserSidebar() {
  const { switchRole, isSwitching, switchingRole } = useRoleSwitch()
  const isSwitchingToAdmin = isSwitching && switchingRole === ROLE.ADMIN

  function handleSwitchToAdmin() {
    switchRole(ROLE.ADMIN)
  }

  function handleLogout() {
    void signOut({ callbackUrl: "/" })
  }

  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-8 pb-5 md:px-5 md:pt-14 md:pb-6">
        <h1 className="text-2xl font-bold leading-none text-foreground md:text-[30px]">
          User
        </h1>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/home" aria-current="page" />}
                  isActive
                  size="lg"
                  className="h-12 rounded-none px-4 text-base font-normal sm:text-lg md:h-16.5 md:text-xl"
                >
                  <HomeIcon aria-hidden />
                  <span>Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  type="button"
                  size="lg"
                  className="h-12 hover:cursor-pointer rounded-none px-4 text-base font-normal sm:text-lg md:h-16.5 md:text-xl"
                  disabled={isSwitchingToAdmin}
                  onClick={handleSwitchToAdmin}
                >
                  {isSwitchingToAdmin ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <ArrowLeftRightIcon data-icon="inline-start" />
                  )}
                  <span>Switch to Admin</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              size="lg"
              className="h-12 cursor-pointer rounded-none px-4 text-base font-normal sm:text-lg md:h-16.5 md:text-xl"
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
