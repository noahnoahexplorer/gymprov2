"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Users,
  MessageSquare,
  Calendar,
  DollarSign,
  Clock,
  Target,
  Download,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react"
import type { DateRange } from "react-day-picker"
import { addDays } from "date-fns"

interface AnalyticsData {
  businessMetrics: {
    totalRevenue: number
    revenueGrowth: number
    totalAppointments: number
    appointmentGrowth: number
    activeCustomers: number
    customerGrowth: number
    avgResponseTime: number
    responseTimeChange: number
  }
  workflowMetrics: {
    totalMessages: number
    successRate: number
    avgProcessingTime: number
    workflowExecutions: number
  }
  chartData: {
    revenueChart: Array<{ month: string; revenue: number; appointments: number }>
    messageVolumeChart: Array<{ date: string; messages: number; responses: number }>
    customerGrowthChart: Array<{ month: string; new: number; returning: number; total: number }>
    workflowPerformanceChart: Array<{ workflow: string; executions: number; successRate: number }>
    servicePopularityChart: Array<{ service: string; bookings: number; revenue: number }>
    hourlyActivityChart: Array<{ hour: string; messages: number; bookings: number }>
  }
}

export function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  })
  const [timeframe, setTimeframe] = useState("30d")
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Mock analytics data - in real app, this would come from Supabase
  const [analyticsData] = useState<AnalyticsData>({
    businessMetrics: {
      totalRevenue: 12450,
      revenueGrowth: 15.2,
      totalAppointments: 156,
      appointmentGrowth: 8.7,
      activeCustomers: 89,
      customerGrowth: 12.3,
      avgResponseTime: 2.3,
      responseTimeChange: -0.5,
    },
    workflowMetrics: {
      totalMessages: 3421,
      successRate: 94.2,
      avgProcessingTime: 1.8,
      workflowExecutions: 1247,
    },
    chartData: {
      revenueChart: [
        { month: "Jan", revenue: 8500, appointments: 120 },
        { month: "Feb", revenue: 9200, appointments: 135 },
        { month: "Mar", revenue: 10100, appointments: 142 },
        { month: "Apr", revenue: 11300, appointments: 158 },
        { month: "May", revenue: 12450, appointments: 156 },
      ],
      messageVolumeChart: [
        { date: "Mon", messages: 45, responses: 43 },
        { date: "Tue", messages: 52, responses: 50 },
        { date: "Wed", messages: 38, responses: 36 },
        { date: "Thu", messages: 61, responses: 58 },
        { date: "Fri", messages: 55, responses: 52 },
        { date: "Sat", messages: 42, responses: 40 },
        { date: "Sun", messages: 28, responses: 26 },
      ],
      customerGrowthChart: [
        { month: "Jan", new: 15, returning: 45, total: 60 },
        { month: "Feb", new: 18, returning: 52, total: 70 },
        { month: "Mar", new: 22, returning: 58, total: 80 },
        { month: "Apr", new: 19, returning: 65, total: 84 },
        { month: "May", new: 16, returning: 73, total: 89 },
      ],
      workflowPerformanceChart: [
        { workflow: "Message Handler", executions: 456, successRate: 96.5 },
        { workflow: "Appointment Scheduler", executions: 234, successRate: 92.8 },
        { workflow: "Customer Manager", executions: 345, successRate: 98.2 },
        { workflow: "Email Notifications", executions: 212, successRate: 87.3 },
      ],
      servicePopularityChart: [
        { service: "Hair Cut", bookings: 45, revenue: 2925 },
        { service: "Hair Color", bookings: 32, revenue: 3840 },
        { service: "Hair Cut & Color", bookings: 28, revenue: 4480 },
        { service: "Styling", bookings: 35, revenue: 1575 },
        { service: "Treatment", bookings: 16, revenue: 1280 },
      ],
      hourlyActivityChart: [
        { hour: "9 AM", messages: 12, bookings: 3 },
        { hour: "10 AM", messages: 18, bookings: 5 },
        { hour: "11 AM", messages: 25, bookings: 7 },
        { hour: "12 PM", messages: 22, bookings: 4 },
        { hour: "1 PM", messages: 15, bookings: 2 },
        { hour: "2 PM", messages: 28, bookings: 8 },
        { hour: "3 PM", messages: 32, bookings: 9 },
        { hour: "4 PM", messages: 26, bookings: 6 },
        { hour: "5 PM", messages: 19, bookings: 4 },
        { hour: "6 PM", messages: 14, bookings: 2 },
      ],
    },
  })

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  const handleExport = () => {
    // In real app, this would generate and download a report
    console.log("Exporting analytics report...")
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`
  }

  const getTrendIcon = (value: number) => {
    return value > 0 ? (
      <TrendingUp className="w-4 h-4 text-green-500" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-500" />
    )
  }

  const getTrendColor = (value: number) => {
    return value > 0 ? "text-green-600" : "text-red-600"
  }

  const COLORS = ["#059669", "#10b981", "#34d399", "#6ee7b7", "#a7f3d0"]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">
            Business Intelligence
          </h2>
          <p className="text-slate-600 mt-1">Advanced analytics and performance insights for your salon</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-36 bg-white/80 backdrop-blur-sm border-slate-200/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={handleExport}
            className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm border border-slate-200/60 shadow-lg">
          <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/10 data-[state=active]:to-blue-500/10 data-[state=active]:text-emerald-700"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="business"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/10 data-[state=active]:to-blue-500/10 data-[state=active]:text-emerald-700"
          >
            Business
          </TabsTrigger>
          <TabsTrigger
            value="workflows"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/10 data-[state=active]:to-blue-500/10 data-[state=active]:text-emerald-700"
          >
            Smart Workflows
          </TabsTrigger>
          <TabsTrigger
            value="customers"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/10 data-[state=active]:to-blue-500/10 data-[state=active]:text-emerald-700"
          >
            Customers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-white to-emerald-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Total Revenue</CardTitle>
                <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-lg group-hover:from-emerald-500/20 group-hover:to-emerald-600/20 transition-all duration-200">
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                  {formatCurrency(analyticsData.businessMetrics.totalRevenue)}
                </div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  {getTrendIcon(analyticsData.businessMetrics.revenueGrowth)}
                  <span className={getTrendColor(analyticsData.businessMetrics.revenueGrowth)}>
                    {formatPercentage(analyticsData.businessMetrics.revenueGrowth)}
                  </span>
                  <span className="text-slate-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-blue-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Appointments</CardTitle>
                <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-lg group-hover:from-blue-500/20 group-hover:to-blue-600/20 transition-all duration-200">
                  <Calendar className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {analyticsData.businessMetrics.totalAppointments}
                </div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  {getTrendIcon(analyticsData.businessMetrics.appointmentGrowth)}
                  <span className={getTrendColor(analyticsData.businessMetrics.appointmentGrowth)}>
                    {formatPercentage(analyticsData.businessMetrics.appointmentGrowth)}
                  </span>
                  <span className="text-slate-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-purple-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Active Customers</CardTitle>
                <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-lg group-hover:from-purple-500/20 group-hover:to-purple-600/20 transition-all duration-200">
                  <Users className="h-4 w-4 text-purple-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                  {analyticsData.businessMetrics.activeCustomers}
                </div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  {getTrendIcon(analyticsData.businessMetrics.customerGrowth)}
                  <span className={getTrendColor(analyticsData.businessMetrics.customerGrowth)}>
                    {formatPercentage(analyticsData.businessMetrics.customerGrowth)}
                  </span>
                  <span className="text-slate-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-orange-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Response Time</CardTitle>
                <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-lg group-hover:from-orange-500/20 group-hover:to-orange-600/20 transition-all duration-200">
                  <Clock className="h-4 w-4 text-orange-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                  {analyticsData.businessMetrics.avgResponseTime}s
                </div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  {getTrendIcon(analyticsData.businessMetrics.responseTimeChange)}
                  <span className={getTrendColor(analyticsData.businessMetrics.responseTimeChange)}>
                    {formatPercentage(Math.abs(analyticsData.businessMetrics.responseTimeChange))}
                  </span>
                  <span className="text-slate-500">improvement</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-white via-white to-emerald-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-xl">
                    <DollarSign className="w-5 h-5 text-emerald-600" />
                  </div>
                  Revenue & Appointments
                </CardTitle>
                <CardDescription className="text-slate-600">Monthly revenue and appointment trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    revenue: {
                      label: "Revenue",
                      color: "hsl(var(--chart-1))",
                    },
                    appointments: {
                      label: "Appointments",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData.chartData.revenueChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        stackId="1"
                        stroke="hsl(var(--chart-1))"
                        fill="hsl(var(--chart-1))"
                        fillOpacity={0.6}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="appointments"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white via-white to-blue-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-xl">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                  </div>
                  Message Volume
                </CardTitle>
                <CardDescription className="text-slate-600">Daily message and response activity</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    messages: {
                      label: "Messages",
                      color: "hsl(var(--chart-1))",
                    },
                    responses: {
                      label: "Responses",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.chartData.messageVolumeChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="messages" fill="hsl(var(--chart-1))" />
                      <Bar dataKey="responses" fill="hsl(var(--chart-2))" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="business" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-white via-white to-purple-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-xl">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                  </div>
                  Service Popularity
                </CardTitle>
                <CardDescription className="text-slate-600">Most booked services and revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    bookings: {
                      label: "Bookings",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analyticsData.chartData.servicePopularityChart}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ service, percent }) => `${service} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="bookings"
                      >
                        {analyticsData.chartData.servicePopularityChart.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white via-white to-orange-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-xl">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  Hourly Activity
                </CardTitle>
                <CardDescription className="text-slate-600">Messages and bookings by hour</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    messages: {
                      label: "Messages",
                      color: "hsl(var(--chart-1))",
                    },
                    bookings: {
                      label: "Bookings",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsData.chartData.hourlyActivityChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="messages" stroke="hsl(var(--chart-1))" strokeWidth={2} />
                      <Line type="monotone" dataKey="bookings" stroke="hsl(var(--chart-2))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Service Performance Table */}
          <Card className="bg-gradient-to-br from-white via-white to-slate-50/30 border-slate-200/60 shadow-xl">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-slate-500/10 to-slate-600/10 rounded-xl">
                  <Target className="w-5 h-5 text-slate-600" />
                </div>
                Service Performance
              </CardTitle>
              <CardDescription className="text-slate-600">Detailed breakdown of service metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left p-3 font-semibold text-slate-700">Service</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Bookings</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Revenue</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Avg. Price</th>
                      <th className="text-right p-3 font-semibold text-slate-700">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyticsData.chartData.servicePopularityChart.map((service, index) => {
                      const totalBookings = analyticsData.chartData.servicePopularityChart.reduce(
                        (sum, s) => sum + s.bookings,
                        0,
                      )
                      const share = (service.bookings / totalBookings) * 100
                      const avgPrice = service.revenue / service.bookings

                      return (
                        <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 font-medium text-slate-800">{service.service}</td>
                          <td className="text-right p-3 text-slate-600">{service.bookings}</td>
                          <td className="text-right p-3 text-slate-600">{formatCurrency(service.revenue)}</td>
                          <td className="text-right p-3 text-slate-600">{formatCurrency(avgPrice)}</td>
                          <td className="text-right p-3 text-slate-600">{share.toFixed(1)}%</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-white to-emerald-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Smart Messages</CardTitle>
                <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-lg group-hover:from-emerald-500/20 group-hover:to-emerald-600/20 transition-all duration-200">
                  <MessageSquare className="h-4 w-4 text-emerald-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                  {analyticsData.workflowMetrics.totalMessages.toLocaleString()}
                </div>
                <p className="text-xs text-slate-500 mt-1">AI-processed this month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-blue-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Success Rate</CardTitle>
                <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-lg group-hover:from-blue-500/20 group-hover:to-blue-600/20 transition-all duration-200">
                  <Target className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {analyticsData.workflowMetrics.successRate}%
                </div>
                <p className="text-xs text-slate-500 mt-1">Automation execution success</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-purple-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Processing Time</CardTitle>
                <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-lg group-hover:from-purple-500/20 group-hover:to-purple-600/20 transition-all duration-200">
                  <Clock className="h-4 w-4 text-purple-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                  {analyticsData.workflowMetrics.avgProcessingTime}s
                </div>
                <p className="text-xs text-slate-500 mt-1">Average response time</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-orange-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Executions</CardTitle>
                <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-lg group-hover:from-orange-500/20 group-hover:to-orange-600/20 transition-all duration-200">
                  <Sparkles className="h-4 w-4 text-orange-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                  {analyticsData.workflowMetrics.workflowExecutions.toLocaleString()}
                </div>
                <p className="text-xs text-slate-500 mt-1">Total automation runs</p>
              </CardContent>
            </Card>
          </div>

          {/* Workflow Performance Chart */}
          <Card className="bg-gradient-to-br from-white via-white to-slate-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-slate-500/10 to-slate-600/10 rounded-xl">
                  <Target className="w-5 h-5 text-slate-600" />
                </div>
                Smart Automation Performance
              </CardTitle>
              <CardDescription className="text-slate-600">
                Execution count and success rate by automation type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  executions: {
                    label: "Executions",
                    color: "hsl(var(--chart-1))",
                  },
                  successRate: {
                    label: "Success Rate",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-[400px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.chartData.workflowPerformanceChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="workflow" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar yAxisId="left" dataKey="executions" fill="hsl(var(--chart-1))" />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="successRate"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-8">
          <Card className="bg-gradient-to-br from-white via-white to-blue-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-xl">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                Customer Growth Intelligence
              </CardTitle>
              <CardDescription className="text-slate-600">New vs returning customers over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  new: {
                    label: "New Customers",
                    color: "hsl(var(--chart-1))",
                  },
                  returning: {
                    label: "Returning Customers",
                    color: "hsl(var(--chart-2))",
                  },
                  total: {
                    label: "Total Active",
                    color: "hsl(var(--chart-3))",
                  },
                }}
                className="h-[400px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.chartData.customerGrowthChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="new"
                      stackId="1"
                      stroke="hsl(var(--chart-1))"
                      fill="hsl(var(--chart-1))"
                    />
                    <Area
                      type="monotone"
                      dataKey="returning"
                      stackId="1"
                      stroke="hsl(var(--chart-2))"
                      fill="hsl(var(--chart-2))"
                    />
                    <Line type="monotone" dataKey="total" stroke="hsl(var(--chart-3))" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Customer Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-white to-emerald-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 rounded-lg">
                    <Users className="w-4 h-4 text-emerald-600" />
                  </div>
                  Customer Retention
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent mb-2">
                  82%
                </div>
                <p className="text-sm text-slate-600 mb-4">Customers return within 3 months</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Retention Rate</span>
                    <span className="font-semibold text-slate-800">82%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full shadow-sm"
                      style={{ width: "82%" }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-purple-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-lg">
                    <DollarSign className="w-4 h-4 text-purple-600" />
                  </div>
                  Avg. Customer Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent mb-2">
                  $140
                </div>
                <p className="text-sm text-slate-600 mb-4">Average spend per customer</p>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>New customers:</span>
                    <span className="font-semibold">$95</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Returning customers:</span>
                    <span className="font-semibold">$165</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-orange-50/30 border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-lg">
                    <Star className="w-4 h-4 text-orange-600" />
                  </div>
                  Satisfaction Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  4.8/5
                </div>
                <p className="text-sm text-slate-600 mb-4">Based on 156 reviews</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= 4.8 ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
