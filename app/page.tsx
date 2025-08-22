import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  MessageSquare,
  Users,
  BarChart3,
  Calendar,
  Activity,
  Sparkles,
  Bot,
  Zap,
  TrendingUp,
  Clock,
  Star,
  Dumbbell,
} from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">
                Welcome back, Mike
              </h1>
              <p className="text-slate-600 mt-1">Your gym is running smoothly with intelligent automation</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 text-emerald-700 border-emerald-200 px-4 py-2">
                <Sparkles className="w-4 h-4 mr-2" />
                AI Assistant Active
              </Badge>
              <Button className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg hover:shadow-xl transition-all duration-200">
                <Bot className="w-4 h-4 mr-2" />
                Quick Setup
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-white to-slate-50/50 border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Smart Workflows</CardTitle>
              <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-lg group-hover:from-emerald-500/20 group-hover:to-emerald-600/20 transition-all duration-200">
                <Zap className="h-4 w-4 text-emerald-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                3
              </div>
              <p className="text-xs text-slate-500 flex items-center mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                All systems operational
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white to-blue-50/50 border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Messages Today</CardTitle>
              <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-lg group-hover:from-blue-500/20 group-hover:to-blue-600/20 transition-all duration-200">
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                127
              </div>
              <p className="text-xs text-slate-500 flex items-center mt-1">
                <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
                +12% from yesterday
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white to-purple-50/50 border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Active Members</CardTitle>
              <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-lg group-hover:from-purple-500/20 group-hover:to-purple-600/20 transition-all duration-200">
                <Users className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                89
              </div>
              <p className="text-xs text-slate-500 flex items-center mt-1">
                <Sparkles className="w-3 h-3 mr-1 text-purple-500" />
                +5 new this week
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white to-orange-50/50 border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Training Sessions</CardTitle>
              <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-lg group-hover:from-orange-500/20 group-hover:to-orange-600/20 transition-all duration-200">
                <Dumbbell className="h-4 w-4 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                24
              </div>
              <p className="text-xs text-slate-500 flex items-center mt-1">
                <Calendar className="w-3 h-3 mr-1 text-orange-500" />
                Scheduled this week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-gradient-to-br from-white via-white to-emerald-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-xl">
                  <Activity className="w-6 h-6 text-emerald-600" />
                </div>
                Smart Automation Monitor
              </CardTitle>
              <CardDescription className="text-slate-600">
                Real-time status of your intelligent workflow systems
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50/50 to-green-50/50 rounded-xl border border-emerald-100/50 hover:shadow-md transition-all duration-200">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                      <div className="absolute inset-0 w-3 h-3 bg-emerald-500 rounded-full animate-ping opacity-20"></div>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">WhatsApp Assistant</p>
                      <p className="text-sm text-slate-600">Processing 15 conversations</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100/50 hover:shadow-md transition-all duration-200">
                  <div className="flex items-center gap-4">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-semibold text-slate-800">Member Intelligence</p>
                      <p className="text-sm text-slate-600">8 profiles enhanced</p>
                    </div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">Running</Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50/50 to-pink-50/50 rounded-xl border border-red-100/50 hover:shadow-md transition-all duration-200">
                  <div className="flex items-center gap-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <div>
                      <p className="font-semibold text-slate-800">Email Notifications</p>
                      <p className="text-sm text-slate-600">Connection issue detected</p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                    Attention
                  </Badge>
                </div>
              </div>
              <Link href="/dashboard">
                <Button className="w-full mt-6 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg hover:shadow-xl transition-all duration-200">
                  <Activity className="w-4 h-4 mr-2" />
                  View Detailed Monitoring
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white via-white to-purple-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-xl">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                Member Intelligence
              </CardTitle>
              <CardDescription className="text-slate-600">
                AI-powered member insights and relationship management
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 rounded-xl border border-purple-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Smart Conversations</p>
                    <p className="text-sm text-slate-600">15 AI-assisted chats today</p>
                  </div>
                  <Button size="sm" className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200">
                    View
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50/50 to-cyan-50/50 rounded-xl border border-blue-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Member Profiles</p>
                    <p className="text-sm text-slate-600">89 intelligent profiles</p>
                  </div>
                  <Button size="sm" className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200">
                    Manage
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50/50 to-yellow-50/50 rounded-xl border border-orange-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Training History</p>
                    <p className="text-sm text-slate-600">156 sessions this month</p>
                  </div>
                  <Button size="sm" className="bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200">
                    Review
                  </Button>
                </div>
              </div>
              <Link href="/customers">
                <Button className="w-full mt-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg hover:shadow-xl transition-all duration-200">
                  <Users className="w-4 h-4 mr-2" />
                  Member Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white via-white to-blue-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-xl">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                </div>
                Business Intelligence
              </CardTitle>
              <CardDescription className="text-slate-600">Advanced analytics and performance insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50/50 to-emerald-50/50 rounded-xl border border-green-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Response Time</p>
                    <p className="text-sm text-slate-600">Avg: 2.3 seconds</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    <Star className="w-3 h-3 mr-1" />
                    Excellent
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Session Conversion</p>
                    <p className="text-sm text-slate-600">68% this month</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Good
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 rounded-xl border border-purple-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Member Satisfaction</p>
                    <p className="text-sm text-slate-600">4.8/5 rating</p>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Star className="w-3 h-3 mr-1" />
                    Outstanding
                  </Badge>
                </div>
              </div>
              <Link href="/analytics">
                <Button className="w-full mt-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white via-white to-orange-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-xl">
                  <Bot className="w-6 h-6 text-orange-600" />
                </div>
                Smart Integrations
              </CardTitle>
              <CardDescription className="text-slate-600">
                Seamless connections with your business tools
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50/50 to-emerald-50/50 rounded-xl border border-green-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">API Endpoint</p>
                    <p className="text-sm text-slate-600">Ready to receive events</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Active
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50/50 to-cyan-50/50 rounded-xl border border-blue-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Last Activity</p>
                    <p className="text-sm text-slate-600">2 minutes ago</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    <Clock className="w-3 h-3 mr-1" />
                    Recent
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 rounded-xl border border-purple-100/50 hover:shadow-md transition-all duration-200">
                  <div>
                    <p className="font-semibold text-slate-800">Events Today</p>
                    <p className="text-sm text-slate-600">127 processed</p>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Star className="w-3 h-3 mr-1" />
                    100% success
                  </Badge>
                </div>
              </div>
              <Link href="/webhooks">
                <Button className="w-full mt-6 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 shadow-lg hover:shadow-xl transition-all duration-200">
                  <Zap className="w-4 h-4 mr-2" />
                  Manage Integrations
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
