import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get("timeframe") || "30d"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Calculate date range based on timeframe
    let dateFilter = ""
    const now = new Date()

    if (startDate && endDate) {
      dateFilter = `AND created_at BETWEEN '${startDate}' AND '${endDate}'`
    } else {
      switch (timeframe) {
        case "7d":
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          dateFilter = `AND created_at >= '${sevenDaysAgo.toISOString()}'`
          break
        case "30d":
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          dateFilter = `AND created_at >= '${thirtyDaysAgo.toISOString()}'`
          break
        case "90d":
          const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          dateFilter = `AND created_at >= '${ninetyDaysAgo.toISOString()}'`
          break
        case "1y":
          const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
          dateFilter = `AND created_at >= '${oneYearAgo.toISOString()}'`
          break
      }
    }

    // Fetch business metrics
    const { data: appointments, error: appointmentsError } = await supabase
      .from("appointments")
      .select("*")
      .gte("created_at", new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString())

    const { data: customers, error: customersError } = await supabase
      .from("customers")
      .select("*")
      .eq("status", "active")

    const { data: conversations, error: conversationsError } = await supabase
      .from("conversations")
      .select("*")
      .gte("processed_at", new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString())

    const { data: workflowStatus, error: workflowError } = await supabase.from("workflow_status").select("*")

    if (appointmentsError || customersError || conversationsError || workflowError) {
      console.error("Database error:", { appointmentsError, customersError, conversationsError, workflowError })
      return NextResponse.json({ error: "Failed to fetch analytics data" }, { status: 500 })
    }

    // Calculate metrics
    const totalAppointments = appointments?.length || 0
    const totalCustomers = customers?.length || 0
    const totalMessages = conversations?.length || 0
    const completedAppointments = appointments?.filter((apt) => apt.status === "completed") || []

    // Mock revenue calculation (in real app, you'd have pricing data)
    const avgServicePrice = 45 // Average gym service price
    const totalRevenue = completedAppointments.length * avgServicePrice

    // Calculate success rate from workflow status
    const totalExecutions = workflowStatus?.reduce((sum, ws) => sum + (ws.execution_count || 0), 0) || 0
    const failedWorkflows = workflowStatus?.filter((ws) => ws.status === "error").length || 0
    const successRate = totalExecutions > 0 ? ((totalExecutions - failedWorkflows) / totalExecutions) * 100 : 100

    // Mock response time calculation
    const avgResponseTime = 2.3

    const analyticsData = {
      businessMetrics: {
        totalRevenue,
        revenueGrowth: 15.2, // Mock growth percentage
        totalAppointments,
        appointmentGrowth: 8.7,
        activeCustomers: totalCustomers,
        customerGrowth: 12.3,
        avgResponseTime,
        responseTimeChange: -0.5,
      },
      workflowMetrics: {
        totalMessages,
        successRate: Math.round(successRate * 10) / 10,
        avgProcessingTime: 1.8,
        workflowExecutions: totalExecutions,
      },
      // In a real app, you'd generate these from actual data
      chartData: {
        revenueChart: [
          { month: "Jan", revenue: 8500, appointments: 120 },
          { month: "Feb", revenue: 9200, appointments: 135 },
          { month: "Mar", revenue: 10100, appointments: 142 },
          { month: "Apr", revenue: 11300, appointments: 158 },
          { month: "May", revenue: totalRevenue, appointments: totalAppointments },
        ],
        messageVolumeChart: generateMockMessageVolume(totalMessages),
        customerGrowthChart: generateMockCustomerGrowth(totalCustomers),
        workflowPerformanceChart:
          workflowStatus?.map((ws) => ({
            workflow: ws.workflow_name,
            executions: ws.execution_count || 0,
            successRate: ws.status === "error" ? 85 : 95,
          })) || [],
        servicePopularityChart: generateMockServiceData(completedAppointments),
        hourlyActivityChart: generateMockHourlyData(),
      },
    }

    return NextResponse.json(analyticsData, { status: 200 })
  } catch (error) {
    console.error("Analytics API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Helper functions to generate mock chart data
function generateMockMessageVolume(totalMessages: number) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  return days.map((day) => ({
    date: day,
    messages: Math.floor(totalMessages / 7) + Math.floor(Math.random() * 20),
    responses: Math.floor(totalMessages / 7) - 2 + Math.floor(Math.random() * 15),
  }))
}

function generateMockCustomerGrowth(totalCustomers: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May"]
  return months.map((month, index) => ({
    month,
    new: 15 + Math.floor(Math.random() * 10),
    returning: Math.floor(totalCustomers * 0.6) + index * 5,
    total: Math.floor(totalCustomers * (0.6 + index * 0.1)),
  }))
}

function generateMockServiceData(appointments: any[]) {
  const services = [
    "Personal Training",
    "Group Fitness Class",
    "Nutrition Consultation",
    "Fitness Assessment",
    "Massage Therapy",
  ]
  const prices = [75, 25, 65, 50, 80]

  return services.map((service, index) => {
    const bookings = Math.floor(appointments.length / 5) + Math.floor(Math.random() * 10)
    return {
      service,
      bookings,
      revenue: bookings * prices[index],
    }
  })
}

function generateMockHourlyData() {
  const hours = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM"]
  return hours.map((hour) => ({
    hour,
    messages: 10 + Math.floor(Math.random() * 25),
    bookings: 1 + Math.floor(Math.random() * 8),
  }))
}
