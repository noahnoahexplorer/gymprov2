import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const {
      handoffId,
      message,
      agentName,
      customerPhone
    } = await request.json()

    if (!handoffId || !message || !agentName || !customerPhone) {
      return NextResponse.json(
        { error: 'Missing required fields: handoffId, message, agentName, customerPhone' },
        { status: 400 }
      )
    }

    // 1. Save message to database
    const { data: messageRecord, error: messageError } = await supabase
      .from('handoff_messages')
      .insert({
        handoff_id: handoffId,
        message_type: 'text',
        content: message,
        direction: 'outbound',
        sender_type: 'agent',
        sender_name: agentName,
        delivery_status: 'pending'
      })
      .select()
      .single()

    if (messageError) {
      console.error('Error saving message:', messageError)
      return NextResponse.json(
        { error: 'Failed to save message' },
        { status: 500 }
      )
    }

    // 2. Send message via n8n webhook (replace with your n8n webhook URL)
    const n8nWebhookUrl = process.env.N8N_OUTBOUND_MESSAGE_WEBHOOK_URL || 'http://localhost:5678/webhook/send-whatsapp-message'
    
    try {
      const whatsappResponse = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: customerPhone,
          message: message,
          agentName: agentName,
          handoffId: handoffId,
          messageId: messageRecord.id
        })
      })

      if (whatsappResponse.ok) {
        // Update message status to sent
        await supabase
          .from('handoff_messages')
          .update({
            delivery_status: 'sent',
            sent_at: new Date().toISOString()
          })
          .eq('id', messageRecord.id)

        return NextResponse.json({
          success: true,
          message: 'Message sent successfully',
          messageId: messageRecord.id
        })
      } else {
        // Update message status to failed
        await supabase
          .from('handoff_messages')
          .update({
            delivery_status: 'failed'
          })
          .eq('id', messageRecord.id)

        console.error('n8n webhook failed:', await whatsappResponse.text())
        return NextResponse.json(
          { error: 'Failed to send WhatsApp message' },
          { status: 500 }
        )
      }
    } catch (webhookError) {
      console.error('Error calling n8n webhook:', webhookError)
      
      // Update message status to failed
      await supabase
        .from('handoff_messages')
        .update({
          delivery_status: 'failed'
        })
        .eq('id', messageRecord.id)

      return NextResponse.json(
        { error: 'Failed to send message via n8n' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Error in send message API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 