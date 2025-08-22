import { type NextRequest, NextResponse } from "next/server"

interface TriggerWorkflowRequest {
  workflowId: string
  data: any
  webhookUrl?: string
}

interface N8nWorkflowTrigger {
  workflowId: string
  data: any
}

export async function POST(request: NextRequest) {
  try {
    const { workflowId, data, webhookUrl }: TriggerWorkflowRequest = await request.json()

    if (!workflowId) {
      return NextResponse.json({ error: "Workflow ID is required" }, { status: 400 })
    }

    // For WhatsApp messages, try direct webhook URL first
    if (workflowId === "whatsapp-send-message") {
      const directWebhookUrl = process.env.N8N_WEBHOOK_URL || process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
      if (directWebhookUrl) {
        console.log(`[n8n Trigger] Using direct webhook: ${directWebhookUrl}`)
        
        const response = await fetch(directWebhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error(`[n8n Trigger] Direct webhook failed:`, errorText)
          return NextResponse.json(
            {
              error: "Failed to trigger webhook",
              details: errorText,
              url: directWebhookUrl
            },
            { status: response.status },
          )
        }

        const result = await response.json()
        console.log(`[n8n Trigger] Direct webhook successful`)
        
        return NextResponse.json(
          {
            message: "Workflow triggered successfully via direct webhook",
            data: result,
          },
          { status: 200 },
        )
      }
    }

    // Fallback to API-based triggering
    const n8nBaseUrl = process.env.N8N_BASE_URL
    const n8nApiKey = process.env.N8N_API_KEY

    if (!n8nBaseUrl) {
      return NextResponse.json({ 
        error: "n8n configuration missing", 
        details: "Neither N8N_WEBHOOK_URL nor N8N_BASE_URL is configured" 
      }, { status: 500 })
    }

    // Trigger n8n workflow via API
    const triggerUrl = webhookUrl || `${n8nBaseUrl}/webhook/${workflowId}`
    console.log(`[n8n Trigger] Using API trigger: ${triggerUrl}`)

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    
    if (n8nApiKey) {
      headers.Authorization = `Bearer ${n8nApiKey}`
    }

    const response = await fetch(triggerUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[n8n Trigger] Failed to trigger workflow ${workflowId}:`, errorText)
      return NextResponse.json(
        {
          error: "Failed to trigger workflow",
          details: errorText,
          url: triggerUrl
        },
        { status: response.status },
      )
    }

    const result = await response.json()

    console.log(`[n8n Trigger] Successfully triggered workflow ${workflowId}`)
    return NextResponse.json(
      {
        message: "Workflow triggered successfully",
        executionId: result.executionId,
        data: result,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[n8n Trigger] Error triggering workflow:", error)
    return NextResponse.json({ 
      error: "Internal server error", 
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}
