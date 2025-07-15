"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import { BrainCircuit, Home, CalendarDays, NotebookText, Edit, Clock, PenSquare, MessageSquareQuote, Mic2, User, Settings, Users } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { useLanguage } from "@/hooks/use-language"

const navItems = [
  { href: "/dashboard", icon: Home, labelKey: "dashboard" },
  { href: "/planner", icon: CalendarDays, labelKey: "planner" },
  { href: "/notes", icon: NotebookText, labelKey: "notes" },
  { href: "/whiteboard", icon: Edit, labelKey: "whiteboard" },
  { href: "/pomodoro", icon: Clock, labelKey: "pomodoro" },
  { href: "/friends", icon: Users, labelKey: "friends"},
  // AI機能はビルドエラーのため一時的に無効化
  // { href: "/corrector", icon: PenSquare, labelKey: "corrector" },
  // { href: "/q-and-a", icon: MessageSquareQuote, labelKey: "qa" },
  // { href: "/transcribe", icon: Mic2, labelKey: "transcribe" },
  { href: "/profile", icon: User, labelKey: "profile" },
  { href: "/settings", icon: Settings, labelKey: "settings" },
]

export function MainSidebar() {
  const pathname = usePathname()
  const { t } = useLanguage()

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <BrainCircuit className="h-8 w-8 text-sidebar-primary" />
            <span className="text-xl font-semibold text-sidebar-foreground">StudyVerse</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => {
            const label = t.sidebar[item.labelKey as keyof typeof t.sidebar];
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                  tooltip={label}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
