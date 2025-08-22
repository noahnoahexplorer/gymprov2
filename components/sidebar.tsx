"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  BarChart3,
  Settings,
  Calendar,
  Zap,
  ChevronLeft,
  ChevronRight,
  Activity,
  Bot,
  Dumbbell,
  Headphones,
} from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Members", href: "/customers", icon: Users },
  { name: "Conversations", href: "/dashboard", icon: MessageSquare },
  { name: "Agent Dashboard", href: "/agents", icon: Headphones },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Automation", href: "/configuration", icon: Bot },
  { name: "Integrations", href: "/webhooks", icon: Zap },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <div
      className={cn(
        "relative flex flex-col h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-r border-slate-700/50 transition-all duration-300 ease-in-out",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl shadow-lg">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                GymFlow
              </h1>
              <p className="text-xs text-slate-400">Smart Automation</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Status Badge */}
      {!collapsed && (
        <div className="px-4 py-3">
          <Badge className="w-full justify-center bg-gradient-to-r from-emerald-500/20 to-blue-500/20 text-emerald-300 border-emerald-500/30 hover:from-emerald-500/30 hover:to-blue-500/30 transition-all duration-200">
            <Activity className="w-3 h-3 mr-2 animate-pulse" />
            System Active
          </Badge>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ease-in-out",
                  isActive
                    ? "bg-gradient-to-r from-emerald-500/20 to-blue-500/20 text-white shadow-lg border border-emerald-500/30"
                    : "text-slate-300 hover:text-white hover:bg-slate-700/50 hover:shadow-md",
                )}
              >
                <item.icon
                  className={cn(
                    "flex-shrink-0 w-5 h-5 transition-colors duration-200",
                    isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-emerald-400",
                  )}
                />
                {!collapsed && <span className="ml-3 transition-all duration-200">{item.name}</span>}
                {isActive && !collapsed && (
                  <div className="ml-auto w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-xl border border-slate-600/30">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold text-white">AI</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Smart Assistant</p>
              <p className="text-xs text-slate-400">Ready to help</p>
            </div>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      )}
    </div>
  )
}
