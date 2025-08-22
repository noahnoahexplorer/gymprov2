import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const {
      customer_phone,
      customer_name,
      trigger_message,
      trigger_type = 'keyword',
      priority = 'medium',
      customer_context = {},
      n8n_workflow_id,
      handoff_reason
    } = await request.json()

    console.log('[Handoff Create] Incoming request:', {
      customer_phone,
      trigger_message,
      trigger_type,
      priority
    })

    // Validate required fields
    if (!customer_phone || !trigger_message) {
      return NextResponse.json(
        { error: 'customer_phone and trigger_message are required' }, 
        { status: 400 }
      )
    }

    // Find or create customer
    let { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', customer_phone)
      .single()

    if (customerError && customerError.code === 'PGRST116') {
      // Customer doesn't exist, create new one
      console.log('[Handoff Create] Creating new customer')
      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert({
          phone: customer_phone,
          name: customer_name || 'Unknown',
          status: 'active',
          last_interaction: new Date().toISOString()
        })
        .select()
        .single()

      if (createError) {
        console.error('[Handoff Create] Error creating customer:', createError)
        return NextResponse.json(
          { error: 'Failed to create customer' }, 
          { status: 500 }
        )
      }

      customer = newCustomer
    } else if (customerError) {
      console.error('[Handoff Create] Error fetching customer:', customerError)
      return NextResponse.json(
        { error: 'Failed to fetch customer' }, 
        { status: 500 }
      )
    }

    // Check if there's already an active handoff for this customer
    const { data: existingHandoff } = await supabase
      .from('agent_handoffs')
      .select('id, status')
      .eq('customer_id', customer.id)
      .in('status', ['pending', 'claimed', 'active'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (existingHandoff) {
      console.log('[Handoff Create] Existing active handoff found:', existingHandoff.id)
      return NextResponse.json({ 
        success: true, 
        handoff_id: existingHandoff.id,
        customer_id: customer.id,
        message: 'Added to existing handoff session'
      })
    }

    // Create new handoff record
    const { data: handoff, error: handoffError } = await supabase
      .from('agent_handoffs')
      .insert({
        customer_id: customer.id,
        trigger_message,
        trigger_type,
        priority,
        customer_context: {
          ...customer_context,
          customer_name: customer.name,
          membership_type: customer.membership_type || 'basic',
          phone: customer.phone
        },
        n8n_workflow_id,
        handoff_reason: handoff_reason || 'Customer requested human assistance',
        status: 'pending'
      })
      .select()
      .single()

    if (handoffError) {
      console.error('[Handoff Create] Error creating handoff:', handoffError)
      return NextResponse.json(
        { error: 'Failed to create handoff' }, 
        { status: 500 }
      )
    }

    console.log('[Handoff Create] Handoff created successfully:', handoff.id)

    return NextResponse.json({ 
      success: true, 
      handoff_id: handoff.id,
      customer_id: customer.id,
      status: 'pending',
      message: 'Handoff request created successfully'
    })

  } catch (error) {
    console.error('[Handoff Create] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
} 