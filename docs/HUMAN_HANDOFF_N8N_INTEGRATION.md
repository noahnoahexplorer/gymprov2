# Human Handoff System - n8n Integration Guide

## 🎯 Overview

This document outlines the complete n8n workflow integration for handling human agent handoffs when customers send "001" or other trigger keywords.

## 🔄 Workflow Architecture

### Current Flow (Before Handoff)
```
WhatsApp Message → Merge1 (Customer Data) → AI Agent → Response
```

### New Flow (With Handoff)
```
WhatsApp Message → Merge1 (Customer Data) → IF Node → [Handoff OR AI Agent]
```

## 📋 n8n Workflow Configuration

### 1. **IF Node Configuration**

**Node Name:** `Check for Handoff Trigger`

**Condition Setup:**
```javascript
// Condition: Check if message contains handoff triggers
{{ $json.messages[0].text.body.toLowerCase().includes('001') || 
   $json.messages[0].text.body.toLowerCase().includes('human') || 
   $json.messages[0].text.body.toLowerCase().includes('agent') || 
   $json.messages[0].text.body.toLowerCase().includes('help') }}
```

**Routing:**
- **True Branch:** Go to Human Handoff Flow
- **False Branch:** Continue to AI Agent

### 2. **Human Handoff Flow (True Branch)**

#### Step 1: Create Handoff Record
**Node:** `HTTP Request` → `POST to /api/handoffs/create`

**URL:** `{{$json.webhook_base_url}}/api/handoffs/create`

**Body:**
```json
{
  "customer_phone": "{{ $json.messages[0].from }}",
  "customer_name": "{{ $json.name || 'Unknown' }}",
  "trigger_message": "{{ $json.messages[0].text.body }}",
  "trigger_type": "keyword",
  "priority": "{{ $json.messages[0].text.body.toLowerCase().includes('urgent') ? 'high' : 'medium' }}",
  "customer_context": {
    "membership_type": "{{ $json.membership_type }}",
    "total_appointments": "{{ $json.total_appointments }}",
    "last_interaction": "{{ $json.last_interaction }}",
    "preferences": "{{ $json.preferences }}"
  },
  "n8n_workflow_id": "{{ $workflow.id }}",
  "handoff_reason": "Customer requested human assistance"
}
```

#### Step 2: Send Acknowledgment to Customer
**Node:** `WhatsApp Business` → `Send Message`

**Message:**
```
👋 Thanks for reaching out! I've connected you with one of our human agents.

🕐 Expected response time: 2-5 minutes during business hours
📞 For urgent matters, call us at +1-555-GYM-PROS

A team member will be with you shortly!
```

#### Step 3: Notify Human Agents
**Node:** `HTTP Request` → `POST to /api/handoffs/notify`

**URL:** `{{$json.webhook_base_url}}/api/handoffs/notify`

**Body:**
```json
{
  "handoff_id": "{{ $json.handoff_id }}",
  "notification_channels": ["dashboard", "email", "slack"],
  "priority": "{{ $json.priority }}"
}
```

### 3. **AI Agent Flow (False Branch)**

Continue with existing AI Agent workflow unchanged.

## 🗄️ API Endpoints Required

### 1. **Create Handoff Endpoint**

**File:** `app/api/handoffs/create/route.ts`

```typescript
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

    // Find or create customer
    let { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', customer_phone)
      .single()

    if (!customer) {
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert({
          phone: customer_phone,
          name: customer_name,
          status: 'active'
        })
        .select()
        .single()
      customer = newCustomer
    }

    // Create handoff record
    const { data: handoff, error } = await supabase
      .from('agent_handoffs')
      .insert({
        customer_id: customer.id,
        trigger_message,
        trigger_type,
        priority,
        customer_context,
        n8n_workflow_id,
        handoff_reason,
        status: 'pending'
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ 
      success: true, 
      handoff_id: handoff.id,
      customer_id: customer.id 
    })

  } catch (error) {
    console.error('Create handoff error:', error)
    return NextResponse.json(
      { error: 'Failed to create handoff' }, 
      { status: 500 }
    )
  }
}
```

### 2. **Notify Agents Endpoint**

**File:** `app/api/handoffs/notify/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { handoff_id, notification_channels, priority } = await request.json()

    // Get handoff details
    const { data: handoff } = await supabase
      .from('agent_handoffs')
      .select(`
        *,
        customers (name, phone, membership_type)
      `)
      .eq('id', handoff_id)
      .single()

    // Notify via dashboard (real-time)
    if (notification_channels.includes('dashboard')) {
      // Trigger real-time notification to human agent dashboard
      await supabase
        .from('agent_handoffs')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', handoff_id)
    }

    // Additional notification channels can be added here
    // - Email notifications
    // - Slack/Teams integration
    // - SMS alerts for urgent requests

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Notify agents error:', error)
    return NextResponse.json(
      { error: 'Failed to notify agents' }, 
      { status: 500 }
    )
  }
}
```

## 🎮 Human Agent Interface Features

### Dashboard Requirements

1. **Real-time Handoff Queue**
   - Live updates of pending handoffs
   - Priority sorting (urgent → high → medium → low)
   - Customer context display
   - Claim/Accept buttons

2. **Active Chat Interface**
   - WhatsApp-style chat interface
   - Customer profile sidebar
   - Quick response templates
   - File/image sharing capability

3. **Performance Metrics**
   - Response time tracking
   - Resolution time monitoring
   - Customer satisfaction scores
   - Workload distribution

### Key Actions

- **Claim Handoff:** Agent claims a pending request
- **Start Session:** Begin active chat session
- **Send Message:** Send message via WhatsApp API
- **End Session:** Mark handoff as completed
- **Transfer:** Transfer to another agent
- **Escalate:** Escalate to supervisor

## 📊 Analytics & Reporting

### Metrics Tracked

1. **Performance Metrics**
   - Average response time
   - Average resolution time
   - Customer satisfaction scores
   - Agent workload distribution

2. **Volume Metrics**
   - Daily handoff requests
   - Peak hours analysis
   - Trigger keyword analysis
   - Customer satisfaction trends

3. **Quality Metrics**
   - First contact resolution rate
   - Escalation rate
   - Follow-up requirements
   - Customer feedback scores

## 🔧 Configuration Options

### Handoff Triggers

```javascript
// Configurable trigger keywords
const HANDOFF_TRIGGERS = [
  '001',           // Primary handoff code
  'human',         // Request human agent
  'agent',         // Request human agent
  'help',          // General help request
  'urgent',        // Urgent assistance
  'complaint',     // Complaint handling
  'billing',       // Billing issues
  'cancel',        // Cancellation requests
];

// Priority mapping
const PRIORITY_MAPPING = {
  'urgent': 'high',
  'complaint': 'high', 
  'billing': 'medium',
  'cancel': 'medium',
  'default': 'medium'
};
```

### Business Hours Configuration

```json
{
  "business_hours": {
    "monday": {"start": "08:00", "end": "20:00"},
    "tuesday": {"start": "08:00", "end": "20:00"},
    "wednesday": {"start": "08:00", "end": "20:00"},
    "thursday": {"start": "08:00", "end": "20:00"},
    "friday": {"start": "08:00", "end": "20:00"},
    "saturday": {"start": "09:00", "end": "18:00"},
    "sunday": {"start": "10:00", "end": "16:00"}
  },
  "timezone": "America/New_York",
  "after_hours_message": "We're currently closed. Our team will respond when we open at 8 AM. For emergencies, call +1-555-GYM-PROS."
}
```

## 🚀 Implementation Steps

1. **Deploy Database Schema**
   ```bash
   # Run the migration
   psql -h your-db-host -d your-db -f scripts/003_agent_handoff_schema.sql
   ```

2. **Update n8n Workflow**
   - Add IF node before AI Agent
   - Configure handoff branch
   - Test trigger conditions

3. **Deploy API Endpoints**
   - Create handoff creation endpoint
   - Create notification endpoint
   - Test with n8n integration

4. **Build Human Agent Dashboard**
   - Real-time handoff queue
   - Chat interface
   - Agent management

5. **Configure Monitoring**
   - Set up performance tracking
   - Configure alerting
   - Create reporting dashboards

This system provides a robust, scalable solution for human agent handoffs with comprehensive tracking and analytics capabilities. 