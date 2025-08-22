import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const {
      handoffId,
      agentNotes,
      resolutionSummary,
      customerSatisfactionScore
    } = await request.json()

    if (!handoffId) {
      return NextResponse.json(
        { error: 'Missing required field: handoffId' },
        { status: 400 }
      )
    }

    // Get current handoff to calculate timing
    const { data: currentHandoff, error: fetchError } = await supabase
      .from('agent_handoffs')
      .select('*')
      .eq('id', handoffId)
      .single()

    if (fetchError) {
      console.error('Error fetching handoff:', fetchError)
      return NextResponse.json(
        { error: 'Handoff not found' },
        { status: 404 }
      )
    }

    // Calculate session duration and resolution time
    const now = new Date()
    const createdAt = new Date(currentHandoff.created_at)
    const sessionStartedAt = currentHandoff.session_started_at ? new Date(currentHandoff.session_started_at) : null
    
    const resolutionTimeMinutes = Math.round((now.getTime() - createdAt.getTime()) / (1000 * 60))
    const sessionDurationMinutes = sessionStartedAt 
      ? Math.round((now.getTime() - sessionStartedAt.getTime()) / (1000 * 60))
      : null

    // Update handoff record
    const { data, error } = await supabase
      .from('agent_handoffs')
      .update({
        status: 'completed',
        session_ended_at: now.toISOString(),
        resolution_time_minutes: resolutionTimeMinutes,
        session_duration_minutes: sessionDurationMinutes,
        agent_notes: agentNotes || null,
        resolution_summary: resolutionSummary || null,
        customer_satisfaction_score: customerSatisfactionScore || null,
        updated_at: now.toISOString()
      })
      .eq('id', handoffId)
      .select()
      .single()

    if (error) {
      console.error('Error completing handoff:', error)
      return NextResponse.json(
        { error: 'Failed to complete handoff' },
        { status: 500 }
      )
    }

    // Log completion message
    await supabase
      .from('handoff_messages')
      .insert({
        handoff_id: handoffId,
        message_type: 'text',
        content: `Session completed by ${currentHandoff.assigned_agent_name || 'agent'}. ${resolutionSummary || 'No summary provided.'}`,
        direction: 'outbound',
        sender_type: 'system',
        sender_name: 'System',
        delivery_status: 'sent'
      })

    return NextResponse.json({
      success: true,
      handoff: data,
      metrics: {
        resolutionTimeMinutes,
        sessionDurationMinutes
      }
    })

  } catch (error) {
    console.error('Error in complete handoff API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 