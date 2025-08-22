import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { handoffId, agentName, agentId } = await request.json()

    if (!handoffId || !agentName) {
      return NextResponse.json(
        { error: 'Missing required fields: handoffId, agentName' },
        { status: 400 }
      )
    }

    // Update handoff record
    const { data, error } = await supabase
      .from('agent_handoffs')
      .update({
        status: 'claimed',
        assigned_agent_name: agentName,
        assigned_agent_id: agentId || null,
        assigned_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', handoffId)
      .eq('status', 'pending') // Only allow claiming pending handoffs
      .select()
      .single()

    if (error) {
      console.error('Error claiming handoff:', error)
      return NextResponse.json(
        { error: 'Failed to claim handoff' },
        { status: 500 }
      )
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Handoff not found or already claimed' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      handoff: data
    })

  } catch (error) {
    console.error('Error in claim handoff API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 