import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import crypto from "crypto"

// Webhook event types from n8n
interface N8nWebhookEvent {
  workflowId: string
  executionId: string
  event: "workflow.started" | "workflow.completed" | "workflow.failed" | "message.received" | "customer.created"
  timestamp: string
  data: any
}

interface WhatsAppMessage {
  from: string
  message: string
  messageType: "text" | "audio" | "image"
  timestamp: string
  mediaUrl?: string
}

interface WorkflowResult {
  success: boolean
  response?: string
  error?: string
  customerData?: any
  appointmentData?: any
}

// Verify webhook signature for security
function verifyWebhookSignature(payload: string, signature: string): boolean {
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET
  if (!webhookSecret) return false

  const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(payload).digest("hex")

  return crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expectedSignature, "hex"))
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-n8n-signature")

    // Verify webhook signature in production
    if (process.env.NODE_ENV === "production" && signature) {
      if (!verifyWebhookSignature(body, signature)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
      }
    }

    const event: N8nWebhookEvent = JSON.parse(body)

    console.log(`[n8n Webhook] Received event: ${event.event}`)

    // Handle different webhook events
    switch (event.event) {
      case "message.received":
        return await handleIncomingMessage(event)

      case "workflow.started":
        return await handleWorkflowStarted(event)

      case "workflow.completed":
        return await handleWorkflowCompleted(event)

      case "workflow.failed":
        return await handleWorkflowFailed(event)

      case "customer.created":
        return await handleCustomerCreated(event)

      default:
        console.log(`[n8n Webhook] Unknown event type: ${event.event}`)
        return NextResponse.json({ message: "Event received" }, { status: 200 })
    }
  } catch (error) {
    console.error("[n8n Webhook] Error processing webhook:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function handleIncomingMessage(event: N8nWebhookEvent): Promise<NextResponse> {
  const messageData: WhatsAppMessage = event.data

  try {
    // Find or create customer
    let { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("*")
      .eq("phone", messageData.from)
      .single()

    if (customerError && customerError.code === "PGRST116") {
      // Customer doesn't exist, create new one
      const { data: newCustomer, error: createError } = await supabase
        .from("customers")
        .insert({
          phone: messageData.from,
          status: "active",
          last_interaction: messageData.timestamp,
        })
        .select()
        .single()

      if (createError) {
        console.error("[n8n Webhook] Error creating customer:", createError)
        return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
      }

      customer = newCustomer
    } else if (customerError) {
      console.error("[n8n Webhook] Error fetching customer:", customerError)
      return NextResponse.json({ error: "Failed to fetch customer" }, { status: 500 })
    }

    // Store the conversation
    const { error: conversationError } = await supabase.from("conversations").insert({
      customer_id: customer.id,
      message_type: messageData.messageType,
      content: messageData.message,
      direction: "inbound",
      processed_at: messageData.timestamp,
      workflow_id: event.workflowId,
    })

    if (conversationError) {
      console.error("[n8n Webhook] Error storing conversation:", conversationError)
    }

    // Update customer's last interaction
    await supabase.from("customers").update({ last_interaction: messageData.timestamp }).eq("id", customer.id)

    return NextResponse.json(
      {
        message: "Message processed",
        customerId: customer.id,
        isNewCustomer: !customer.name,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[n8n Webhook] Error handling incoming message:", error)
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 })
  }
}

async function handleWorkflowStarted(event: N8nWebhookEvent): Promise<NextResponse> {
  try {
    // Update workflow status
    await supabase.from("workflow_status").upsert({
      n8n_workflow_id: event.workflowId,
      workflow_name: event.data.workflowName || "Unknown Workflow",
      status: "active",
      last_execution: event.timestamp,
      execution_count: event.data.executionCount || 1,
    })

    console.log(`[n8n Webhook] Workflow started: ${event.workflowId}`)
    return NextResponse.json({ message: "Workflow status updated" }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error handling workflow started:", error)
    return NextResponse.json({ error: "Failed to update workflow status" }, { status: 500 })
  }
}

async function handleWorkflowCompleted(event: N8nWebhookEvent): Promise<NextResponse> {
  const result: WorkflowResult = event.data

  try {
    // Update workflow status
    await supabase
      .from("workflow_status")
      .update({
        status: "active",
        last_execution: event.timestamp,
        error_message: null,
      })
      .eq("n8n_workflow_id", event.workflowId)

    // If there's a response message, store it
    if (result.response && event.data.customerId) {
      await supabase.from("conversations").insert({
        customer_id: event.data.customerId,
        message_type: "text",
        content: result.response,
        direction: "outbound",
        processed_at: event.timestamp,
        workflow_id: event.workflowId,
      })
    }

    // If appointment data is provided, store it
    if (result.appointmentData) {
      await supabase.from("appointments").insert({
        customer_id: result.appointmentData.customerId,
        service_type: result.appointmentData.service,
        scheduled_at: result.appointmentData.scheduledAt,
        status: "scheduled",
        notes: result.appointmentData.notes,
        google_calendar_id: result.appointmentData.calendarId,
      })
    }

    console.log(`[n8n Webhook] Workflow completed: ${event.workflowId}`)
    return NextResponse.json({ message: "Workflow completion processed" }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error handling workflow completion:", error)
    return NextResponse.json({ error: "Failed to process workflow completion" }, { status: 500 })
  }
}

async function handleWorkflowFailed(event: N8nWebhookEvent): Promise<NextResponse> {
  try {
    // Update workflow status with error
    await supabase
      .from("workflow_status")
      .update({
        status: "error",
        last_execution: event.timestamp,
        error_message: event.data.error || "Unknown error",
      })
      .eq("n8n_workflow_id", event.workflowId)

    console.error(`[n8n Webhook] Workflow failed: ${event.workflowId} - ${event.data.error}`)
    return NextResponse.json({ message: "Workflow error recorded" }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error handling workflow failure:", error)
    return NextResponse.json({ error: "Failed to record workflow error" }, { status: 500 })
  }
}

async function handleCustomerCreated(event: N8nWebhookEvent): Promise<NextResponse> {
  const customerData = event.data

  try {
    // Update customer with additional information from n8n
    await supabase
      .from("customers")
      .update({
        name: customerData.name,
        email: customerData.email,
        preferences: customerData.preferences || {},
      })
      .eq("phone", customerData.phone)

    console.log(`[n8n Webhook] Customer updated: ${customerData.phone}`)
    return NextResponse.json({ message: "Customer updated" }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error updating customer:", error)
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 })
  }
}
