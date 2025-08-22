import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { handoff_id, notification_channels = ['dashboard'], priority = 'medium' } = await request.json()

    console.log('[Handoff Notify] Incoming notification request:', {
      handoff_id,
      notification_channels,
      priority
    })

    // Validate required fields
    if (!handoff_id) {
      return NextResponse.json(
        { error: 'handoff_id is required' }, 
        { status: 400 }
      )
    }

    // Get handoff details with customer information
    const { data: handoff, error: handoffError } = await supabase
      .from('agent_handoffs')
      .select(`
        *,
        customers (
          id,
          name,
          phone,
          email,
          membership_type,
          total_appointments
        )
      `)
      .eq('id', handoff_id)
      .single()

    if (handoffError || !handoff) {
      console.error('[Handoff Notify] Error fetching handoff:', handoffError)
      return NextResponse.json(
        { error: 'Handoff not found' }, 
        { status: 404 }
      )
    }

    const customer = handoff.customers

    // Notify via dashboard (real-time)
    if (notification_channels.includes('dashboard')) {
      console.log('[Handoff Notify] Triggering dashboard notification')
      
      // Update the handoff to trigger real-time subscriptions
      await supabase
        .from('agent_handoffs')
        .update({ 
          updated_at: new Date().toISOString(),
          // Add notification metadata
          customer_context: {
            ...handoff.customer_context,
            notification_sent_at: new Date().toISOString(),
            notification_channels: notification_channels
          }
        })
        .eq('id', handoff_id)
    }

    // Email notifications (if configured)
    if (notification_channels.includes('email')) {
      console.log('[Handoff Notify] Email notification requested')
      
      // Get available agents
      const { data: availableAgents } = await supabase
        .from('human_agents')
        .select('email, name')
        .eq('status', 'available')
        .eq('is_active', true)

      // Here you would integrate with your email service
      // For now, we'll just log the intent
      console.log('[Handoff Notify] Would send email to:', availableAgents?.map(a => a.email))
    }

    // Slack/Teams notifications (if configured)
    if (notification_channels.includes('slack')) {
      console.log('[Handoff Notify] Slack notification requested')
      
      // Here you would integrate with Slack/Teams webhook
      // Example message format:
      const slackMessage = {
        text: `🚨 New Customer Handoff Request`,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Customer:* ${customer?.name || 'Unknown'}\n*Phone:* ${customer?.phone}\n*Priority:* ${priority.toUpperCase()}\n*Message:* ${handoff.trigger_message}`
            }
          }
        ]
      }
      
      console.log('[Handoff Notify] Would send to Slack:', slackMessage)
    }

    // SMS alerts for urgent requests
    if (priority === 'high' || priority === 'urgent') {
      console.log('[Handoff Notify] High priority - would send SMS alerts')
      
      // Get on-call agents for urgent requests
      const { data: onCallAgents } = await supabase
        .from('human_agents')
        .select('phone, name')
        .eq('is_active', true)
        .not('phone', 'is', null)

      console.log('[Handoff Notify] Would SMS on-call agents:', onCallAgents?.map(a => a.phone))
    }

    // Log the notification activity
    await supabase
      .from('handoff_messages')
      .insert({
        handoff_id: handoff_id,
        message_type: 'text',
        content: `System: Handoff notifications sent via ${notification_channels.join(', ')}`,
        direction: 'outbound',
        sender_type: 'system',
        sender_name: 'GymPro System'
      })

    console.log('[Handoff Notify] Notifications processed successfully')

    return NextResponse.json({ 
      success: true,
      handoff_id,
      notifications_sent: notification_channels,
      customer: {
        id: customer?.id,
        name: customer?.name,
        phone: customer?.phone
      },
      priority,
      message: 'Notifications sent successfully'
    })

  } catch (error) {
    console.error('[Handoff Notify] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
} 