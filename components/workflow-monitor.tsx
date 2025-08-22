"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Pause,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  MessageSquare,
  Calendar,
} from "lucide-react"

interface WorkflowExecution {
  id: string
  workflowName: string
  status: "running" | "completed" | "failed" | "waiting"
  startTime: string
  endTime?: string
  duration?: number
  processedMessages: number
  errors?: string[]
}

interface WorkflowMetrics {
  totalExecutions: number
  successRate: number
  avgResponseTime: number
  messagesProcessed: number
  customersServed: number
  appointmentsBooked: number
}

export function WorkflowMonitor() {
  const [activeTab, setActiveTab] = useState("overview")
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Mock data - in real app, this would come from your API/Supabase
  const [executions] = useState<WorkflowExecution[]>([
    {
      id: "1",
      workflowName: "WhatsApp Message Handler",
      status: "running",
      startTime: "2024-01-20T10:30:00Z",
      processedMessages: 15,
    },
    {
      id: "2",
      workflowName: "Customer Profile Manager",
      status: "completed",
      startTime: "2024-01-20T10:25:00Z",
      endTime: "2024-01-20T10:28:00Z",
      duration: 180,
      processedMessages: 8,
    },
    {
      id: "3",
      workflowName: "Appointment Scheduler",
      status: "completed",
      startTime: "2024-01-20T10:20:00Z",
      endTime: "2024-01-20T10:22:00Z",
      duration: 120,
      processedMessages: 3,
    },
    {
      id: "4",
      workflowName: "Email Notification Sender",
      status: "failed",
      startTime: "2024-01-20T10:15:00Z",
      endTime: "2024-01-20T10:16:00Z",
      duration: 60,
      processedMessages: 0,
      errors: ["SMTP connection timeout", "Invalid email configuration"],
    },
  ])

  const [metrics] = useState<WorkflowMetrics>({
    totalExecutions: 1247,
    successRate: 94.2,
    avgResponseTime: 2.3,
    messagesProcessed: 3421,
    customersServed: 892,
    appointmentsBooked: 156,
  })

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  const getStatusIcon = (status: WorkflowExecution["status"]) => {
    switch (status) {
      case "running":
        return <Activity className="w-4 h-4 text-blue-500 animate-pulse" />
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />
      case "waiting":
        return <Clock className="w-4 h-4 text-yellow-500" />
    }
  }

  const getStatusBadge = (status: WorkflowExecution["status"]) => {
    const variants = {
      running: "default",
      completed: "secondary",
      failed: "destructive",
      waiting: "outline",
    } as const

    return (
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Workflow Monitoring</h2>
          <p className="text-muted-foreground">Real-time status of your n8n automation workflows</p>
        </div>
        <Button onClick={handleRefresh} disabled={isRefreshing} variant="outline">
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metrics.successRate}%</div>
            <Progress value={metrics.successRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metrics.avgResponseTime}s</div>
            <p className="text-xs text-muted-foreground">Excellent performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Processed</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metrics.messagesProcessed.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments Booked</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metrics.appointmentsBooked}</div>
            <p className="text-xs text-muted-foreground">Via automation</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Monitoring */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="executions">Recent Executions</TabsTrigger>
          <TabsTrigger value="logs">Error Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Workflows</CardTitle>
                <CardDescription>Currently running automation workflows</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {executions
                    .filter((exec) => exec.status === "running")
                    .map((execution) => (
                      <div key={execution.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(execution.status)}
                          <div>
                            <p className="font-medium">{execution.workflowName}</p>
                            <p className="text-sm text-muted-foreground">
                              Processing {execution.processedMessages} messages
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Pause className="w-3 h-3 mr-1" />
                            Pause
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Workflow Health</CardTitle>
                <CardDescription>Status overview of all workflows</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">WhatsApp Message Handler</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Customer Profile Manager</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Appointment Scheduler</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Email Notification Sender</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Error</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="executions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Executions</CardTitle>
              <CardDescription>Latest workflow execution history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {executions.map((execution) => (
                  <div
                    key={execution.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(execution.status)}
                      <div>
                        <p className="font-medium">{execution.workflowName}</p>
                        <p className="text-sm text-muted-foreground">
                          Started: {new Date(execution.startTime).toLocaleString()}
                        </p>
                        {execution.duration && (
                          <p className="text-sm text-muted-foreground">Duration: {execution.duration}s</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-medium">{execution.processedMessages} messages</p>
                        {execution.errors && <p className="text-sm text-red-500">{execution.errors.length} errors</p>}
                      </div>
                      {getStatusBadge(execution.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                Error Logs
              </CardTitle>
              <CardDescription>Recent errors and warnings from workflow executions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {executions
                  .filter((exec) => exec.errors && exec.errors.length > 0)
                  .map((execution) => (
                    <div key={execution.id} className="p-4 border border-red-200 bg-red-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-red-800">{execution.workflowName}</h4>
                        <span className="text-sm text-red-600">{new Date(execution.startTime).toLocaleString()}</span>
                      </div>
                      <div className="space-y-1">
                        {execution.errors?.map((error, index) => (
                          <p key={index} className="text-sm text-red-700 font-mono bg-red-100 p-2 rounded">
                            {error}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
