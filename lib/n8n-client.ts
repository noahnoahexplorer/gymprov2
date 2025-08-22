interface N8nClient {
  triggerWorkflow: (workflowId: string, data: any) => Promise<any>
  sendWhatsAppMessage: (phone: string, message: string) => Promise<any>
  scheduleAppointment: (appointmentData: any) => Promise<any>
  sendEmailNotification: (emailData: any) => Promise<any>
}

class N8nClientImpl implements N8nClient {
  private baseUrl: string
  private apiKey: string

  constructor() {
    this.baseUrl = process.env.N8N_BASE_URL || ""
    this.apiKey = process.env.N8N_API_KEY || ""
  }

  async triggerWorkflow(workflowId: string, data: any): Promise<any> {
    try {
      // For WhatsApp messages, use direct webhook URL if available
      if (workflowId === "whatsapp-send-message") {
        const webhookUrl = process.env.N8N_WEBHOOK_URL || process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
        if (webhookUrl) {
          console.log('🔥 WEBHOOK URL:', webhookUrl)
          console.log('🔥 SENDING PAYLOAD TO N8N:', JSON.stringify(data, null, 2))
          
          const response = await fetch(webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          })

          if (!response.ok) {
            throw new Error(`Failed to trigger webhook: ${response.statusText}`)
          }

          const result = await response.json()
          console.log('🔥 N8N RESPONSE:', result)
          return result
        }
      }

      // Fallback to API route
      const response = await fetch("/api/n8n/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workflowId,
          data,
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed to trigger workflow: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Error triggering n8n workflow:", error)
      throw error
    }
  }

  async sendWhatsAppMessage(phone: string, message: string): Promise<any> {
    const payload = {
      phone: phone,
      message: message,
      timestamp: new Date().toISOString(),
    }
    
    console.log('📞 Sending WhatsApp message payload:', payload)
    return this.triggerWorkflow("whatsapp-send-message", payload)
  }

  async scheduleAppointment(appointmentData: {
    customerId: string
    customerPhone: string
    service: string
    date: string
    time: string
    trainerId?: string
    notes?: string
  }): Promise<any> {
    return this.triggerWorkflow("schedule-gym-appointment", {
      ...appointmentData,
      timestamp: new Date().toISOString(),
    })
  }

  async sendEmailNotification(emailData: {
    to: string
    subject: string
    body: string
    type: "summary" | "reminder" | "confirmation" | "class_reminder"
  }): Promise<any> {
    return this.triggerWorkflow("send-email-notification", {
      ...emailData,
      timestamp: new Date().toISOString(),
    })
  }
}

export const n8nClient = new N8nClientImpl()

// Utility functions for common n8n operations
export async function processIncomingMessage(
  phone: string,
  message: string,
  messageType: "text" | "audio" | "image" = "text",
) {
  return n8nClient.triggerWorkflow("process-whatsapp-message", {
    phone,
    message,
    messageType,
    timestamp: new Date().toISOString(),
  })
}

export async function sendWelcomeMessage(phone: string, memberName?: string) {
  return n8nClient.triggerWorkflow("send-welcome-message", {
    phone,
    memberName,
    timestamp: new Date().toISOString(),
  })
}

export async function sendWorkoutReminder(appointmentId: string) {
  return n8nClient.triggerWorkflow("send-workout-reminder", {
    appointmentId,
    timestamp: new Date().toISOString(),
  })
}

export async function sendClassReminder(classId: string) {
  return n8nClient.triggerWorkflow("send-class-reminder", {
    classId,
    timestamp: new Date().toISOString(),
  })
}

export async function generateDailySummary() {
  return n8nClient.triggerWorkflow("generate-daily-summary", {
    date: new Date().toISOString().split("T")[0],
    timestamp: new Date().toISOString(),
  })
}
