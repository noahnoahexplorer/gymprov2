# 📋 Members Page Documentation

## Table of Contents
1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Component Architecture](#component-architecture)
4. [Data Flow](#data-flow)
5. [Supabase Integration](#supabase-integration)
6. [n8n Workflow Integration](#n8n-workflow-integration)
7. [Webhook Implementation](#webhook-implementation)
8. [API Endpoints](#api-endpoints)
9. [Real-time Features](#real-time-features)
10. [Error Handling](#error-handling)
11. [Performance Optimizations](#performance-optimizations)
12. [Configuration Guide](#configuration-guide)

## Overview

The Members Page (Customer Management) is the core interface for managing gym members, their conversations, appointments, and interactions. It provides a comprehensive view of customer data with real-time messaging capabilities powered by WhatsApp Business API through n8n automation workflows.

### Key Features
- **Customer Management**: View, search, and filter member profiles
- **Real-time Messaging**: WhatsApp integration for customer communication
- **Appointment Tracking**: Schedule and manage gym appointments
- **Conversation History**: Complete message history with status indicators
- **Workflow Automation**: Automated responses and notifications via n8n

## Database Schema

### Core Tables

#### 1. `customers` Table
```sql
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,              -- Primary identifier (WhatsApp number)
  name VARCHAR(255),                              -- Member name
  email VARCHAR(255),                             -- Email address
  preferences JSONB DEFAULT '{}',                 -- Custom preferences object
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_interaction TIMESTAMP WITH TIME ZONE,     -- Last message/interaction
  total_appointments INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active',            -- 'active' | 'inactive'
  
  -- Gym-specific fields
  membership_type VARCHAR(50) DEFAULT 'basic',    -- 'basic' | 'premium' | 'vip'
  membership_start_date TIMESTAMP WITH TIME ZONE,
  emergency_contact VARCHAR(255),
  fitness_goals TEXT[]                            -- Array of fitness goals
);
```

#### 2. `conversations` Table
```sql
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  message_type VARCHAR(10) NOT NULL,              -- 'text' | 'audio' | 'image'
  content TEXT NOT NULL,                          -- Message content
  direction VARCHAR(10) NOT NULL,                 -- 'inbound' | 'outbound'
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ai_response TEXT,                               -- AI-generated response
  workflow_id VARCHAR(255)                        -- n8n workflow ID
);
```

#### 3. `appointments` Table
```sql
CREATE TABLE appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  service_type VARCHAR(255) NOT NULL,             -- Service type
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled',         -- 'scheduled' | 'completed' | 'cancelled' | 'no_show'
  notes TEXT,
  trainer_id UUID REFERENCES trainers(id),       -- Optional trainer assignment
  google_calendar_id VARCHAR(255),               -- Google Calendar integration
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 4. `workflow_status` Table
```sql
CREATE TABLE workflow_status (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_name VARCHAR(255) NOT NULL,
  n8n_workflow_id VARCHAR(255) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'active',            -- 'active' | 'inactive' | 'error'
  last_execution TIMESTAMP WITH TIME ZONE,
  execution_count INTEGER DEFAULT 0,
  error_message TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Database Indexes
```sql
-- Performance optimization indexes
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_conversations_customer ON conversations(customer_id);
CREATE INDEX idx_conversations_processed_at ON conversations(processed_at);
CREATE INDEX idx_appointments_customer ON appointments(customer_id);
CREATE INDEX idx_appointments_scheduled_at ON appointments(scheduled_at);
```

## Component Architecture

### Main Component: `CustomerManagement`
**Location**: `components/customer-management.tsx`

```typescript
export function CustomerManagement() {
  // State Management
  const [customers, setCustomers] = useState<CustomerDisplay[]>([])
  const [conversations, setConversations] = useState<ConversationDisplay[]>([])
  const [appointments, setAppointments] = useState<AppointmentDisplay[]>([])
  
  // UI State
  const [activeTab, setActiveTab] = useState("customers")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDisplay | null>(null)
}
```

### Key Interfaces

#### CustomerDisplay Interface
```typescript
interface CustomerDisplay {
  id: string
  name: string
  phone: string                    // Primary identifier
  email?: string
  status: "active" | "inactive"
  lastInteraction: string
  totalAppointments: number
  totalSpent: number
  preferences: string[]
  avatar?: string
  joinDate: string
  membershipType?: string          // 'basic' | 'premium' | 'vip'
  fitnessGoals?: string[]
}
```

#### ConversationDisplay Interface
```typescript
interface ConversationDisplay {
  id: string
  customerId: string
  content: string
  direction: "inbound" | "outbound"
  timestamp: string
  messageType: "text" | "audio" | "image"
  status: "sent" | "delivered" | "read"
  aiResponse?: string
}
```

### UI Components Structure
```
CustomerManagement
├── TabsContainer
│   ├── CustomersTab
│   │   ├── SearchAndFilters
│   │   ├── CustomerTable
│   │   └── CustomerProfile (Dialog)
│   ├── ConversationsTab
│   │   ├── ConversationList
│   │   └── ChatInterface
│   └── AppointmentsTab
│       ├── AppointmentCalendar
│       └── AppointmentDetails
```

## Data Flow

### 1. Initial Data Loading
```mermaid
graph TD
    A[Component Mount] --> B[Load Data]
    B --> C[Fetch Customers]
    B --> D[Fetch Conversations] 
    B --> E[Fetch Appointments]
    C --> F[Transform Data]
    D --> F
    E --> F
    F --> G[Update UI State]
```

### 2. Customer Data Transformation
```typescript
// Raw Supabase data transformation
const transformedCustomers: CustomerDisplay[] = (data || []).map(customer => ({
  id: customer.id,
  name: customer.name || 'Unknown Member',
  phone: customer.phone,
  email: customer.email || undefined,
  status: customer.status as "active" | "inactive",
  lastInteraction: customer.last_interaction || customer.created_at,
  totalAppointments: customer.total_appointments || 0,
  totalSpent: 0, // Calculated from appointments
  preferences: customer.preferences ? Object.keys(customer.preferences) : [],
  joinDate: customer.created_at,
  membershipType: customer.membership_type || undefined,
  fitnessGoals: customer.fitness_goals || []
}))
```

### 3. Search and Filtering Logic
```typescript
const filteredCustomers = customers.filter((customer) => {
  const matchesSearch =
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()))

  const matchesStatus = statusFilter === "all" || customer.status === statusFilter

  return matchesSearch && matchesStatus
})
```

## Supabase Integration

### Configuration
**Location**: `lib/supabase.ts`

```typescript
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Data Fetching Functions

#### Fetch Customers
```typescript
const fetchCustomers = async () => {
  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    // Transform and set data
    setCustomers(transformedCustomers)
  } catch (err) {
    console.error('Error fetching customers:', err)
    setError('Failed to load customers')
  }
}
```

#### Fetch Conversations
```typescript
const fetchConversations = async () => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .order('processed_at', { ascending: true })
    
    if (error) throw error
    
    // Transform conversations data
    const transformedConversations: ConversationDisplay[] = (data || []).map(conv => ({
      id: conv.id,
      customerId: conv.customer_id,
      content: conv.content,
      direction: conv.direction as "inbound" | "outbound",
      timestamp: conv.processed_at,
      messageType: conv.message_type as "text" | "audio" | "image",
      status: conv.direction === "outbound" ? "sent" : "read",
      aiResponse: conv.ai_response
    }))
    
    setConversations(transformedConversations)
  } catch (err) {
    console.error('Error fetching conversations:', err)
  }
}
```

### Row Level Security (RLS)
Enable RLS on all tables for production security:

```sql
-- Enable RLS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_status ENABLE ROW LEVEL SECURITY;

-- Example policy for authenticated users
CREATE POLICY "Allow authenticated users" ON customers
  FOR ALL USING (auth.role() = 'authenticated');
```

## n8n Workflow Integration

### n8n Client Configuration
**Location**: `lib/n8n-client.ts`

```typescript
class N8nClientImpl implements N8nClient {
  private baseUrl: string
  private apiKey: string

  constructor() {
    this.baseUrl = process.env.N8N_BASE_URL || ""
    this.apiKey = process.env.N8N_API_KEY || ""
  }

  async triggerWorkflow(workflowId: string, data: any): Promise<any> {
    // For WhatsApp messages, use direct webhook URL if available
    if (workflowId === "whatsapp-send-message") {
      const webhookUrl = process.env.N8N_WEBHOOK_URL || process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
      if (webhookUrl) {
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        return await response.json()
      }
    }
    
    // Fallback to API route
    return this.apiRouteCall(workflowId, data)
  }
}
```

### Key n8n Workflows

#### 1. WhatsApp Send Message Workflow
**Workflow ID**: `whatsapp-send-message`

**Trigger**: Direct webhook or API call
**Purpose**: Send WhatsApp messages to customers

**Payload Structure**:
```json
{
  "phone": "+1234567890",
  "message": "Hello, this is a test message",
  "timestamp": "2024-01-20T10:30:00Z"
}
```

**Implementation**:
```typescript
async sendWhatsAppMessage(phone: string, message: string): Promise<any> {
  const payload = {
    phone: phone,
    message: message,
    timestamp: new Date().toISOString(),
  }
  
  return this.triggerWorkflow("whatsapp-send-message", payload)
}
```

#### 2. Process Incoming Message Workflow
**Workflow ID**: `process-whatsapp-message`

**Trigger**: WhatsApp webhook
**Purpose**: Process incoming customer messages and generate AI responses

**Data Flow**:
1. Receive WhatsApp webhook
2. Extract message data
3. Identify/create customer
4. Process with AI
5. Store conversation
6. Send automated response (if configured)

#### 3. Appointment Scheduling Workflow
**Workflow ID**: `schedule-gym-appointment`

**Purpose**: Handle appointment bookings and send confirmations

```typescript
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
```

### Environment Variables for n8n
```bash
# n8n Configuration
N8N_BASE_URL=https://your-n8n-instance.com
N8N_API_KEY=your_n8n_api_key
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/whatsapp-send-message
N8N_WEBHOOK_SECRET=your_webhook_secret_for_security

# WhatsApp Business API (for n8n)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
```

## Webhook Implementation

### n8n Webhook Endpoint
**Location**: `app/api/webhooks/n8n/route.ts`

This endpoint receives webhooks from n8n workflows and processes different event types.

#### Security Implementation
```typescript
function verifyWebhookSignature(payload: string, signature: string): boolean {
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET
  if (!webhookSecret) return false

  const expectedSignature = crypto.createHmac("sha256", webhookSecret)
    .update(payload).digest("hex")

  return crypto.timingSafeEqual(
    Buffer.from(signature, "hex"), 
    Buffer.from(expectedSignature, "hex")
  )
}
```

#### Event Handling
```typescript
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
        return NextResponse.json({ message: "Event received" }, { status: 200 })
    }
  } catch (error) {
    console.error("[n8n Webhook] Error processing webhook:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
```

### Event Handlers

#### 1. Handle Incoming Message
```typescript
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

      customer = newCustomer
    }

    // Store the conversation
    await supabase.from("conversations").insert({
      customer_id: customer.id,
      message_type: messageData.messageType,
      content: messageData.message,
      direction: "inbound",
      processed_at: messageData.timestamp,
      workflow_id: event.workflowId,
    })

    // Update customer's last interaction
    await supabase.from("customers")
      .update({ last_interaction: messageData.timestamp })
      .eq("id", customer.id)

    return NextResponse.json({
      message: "Message processed",
      customerId: customer.id,
      isNewCustomer: !customer.name,
    }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error handling incoming message:", error)
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 })
  }
}
```

#### 2. Handle Workflow Completion
```typescript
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

    return NextResponse.json({ message: "Workflow completion processed" }, { status: 200 })
  } catch (error) {
    console.error("[n8n Webhook] Error handling workflow completion:", error)
    return NextResponse.json({ error: "Failed to process workflow completion" }, { status: 500 })
  }
}
```

## API Endpoints

### 1. n8n Trigger Endpoint
**Location**: `app/api/n8n/trigger/route.ts`
**Method**: POST
**Purpose**: Trigger n8n workflows from the frontend

```typescript
export async function POST(request: NextRequest) {
  const { workflowId, data }: TriggerWorkflowRequest = await request.json()

  // For WhatsApp messages, try direct webhook URL first
  if (workflowId === "whatsapp-send-message") {
    const directWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (directWebhookUrl) {
      const response = await fetch(directWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      return await response.json()
    }
  }

  // Fallback to API-based triggering
  // ... API route implementation
}
```

### 2. Analytics Endpoint
**Location**: `app/api/analytics/route.ts`
**Method**: GET
**Purpose**: Provide analytics data for the dashboard

## Real-time Features

### Message Status Updates
The system tracks message status through the conversation flow:

1. **Sent**: Message triggered through n8n
2. **Delivered**: Confirmed delivery via WhatsApp webhook
3. **Read**: Read receipt received (if enabled)

### Live Data Updates
```typescript
// Real-time subscription example (future enhancement)
useEffect(() => {
  const channel = supabase
    .channel('conversations')
    .on('postgres_changes', 
      { event: 'INSERT', schema: 'public', table: 'conversations' },
      (payload) => {
        // Update conversations in real-time
        setConversations(prev => [...prev, transformConversation(payload.new)])
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}, [])
```

## Error Handling

### Database Error Handling
```typescript
const fetchCustomers = async () => {
  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    setCustomers(transformedCustomers)
  } catch (err) {
    console.error('Error fetching customers:', err)
    setError('Failed to load customers')
    // Show user-friendly error message
  }
}
```

### n8n Workflow Error Handling
```typescript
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
```

## Performance Optimizations

### Database Indexing
```sql
-- Performance optimization indexes
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_conversations_customer ON conversations(customer_id);
CREATE INDEX idx_conversations_processed_at ON conversations(processed_at);
CREATE INDEX idx_appointments_customer ON appointments(customer_id);
CREATE INDEX idx_appointments_scheduled_at ON appointments(scheduled_at);
```

### Data Loading Strategy
```typescript
// Load all data in parallel for better performance
useEffect(() => {
  const loadData = async () => {
    setLoading(true)
    await Promise.all([
      fetchCustomers(),
      fetchConversations(),
      fetchAppointments()
    ])
    setLoading(false)
  }
  
  loadData()
}, [])
```

### Search Optimization
```typescript
// Debounced search to avoid excessive API calls
const debouncedSearch = useMemo(
  () => debounce((term: string) => {
    // Perform search
  }, 300),
  []
)
```

## Configuration Guide

### Environment Variables Setup
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# n8n Configuration
N8N_BASE_URL=https://your-n8n-instance.com
N8N_API_KEY=your_n8n_api_key
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/whatsapp-send-message
N8N_WEBHOOK_SECRET=your_webhook_secret_for_security

# WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
```

### Database Setup
1. Create Supabase project
2. Run `scripts/001_initial_schema.sql`
3. Run `scripts/002_gym_schema_update.sql`
4. Enable Row Level Security (RLS)
5. Configure API keys

### n8n Workflow Setup
1. Import workflow JSON files from `docs/`
2. Configure WhatsApp Business API credentials
3. Set up webhook URLs pointing to your app
4. Test workflows with sample data

### Production Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] RLS policies enabled
- [ ] Webhook signatures verified
- [ ] n8n workflows tested
- [ ] Error monitoring configured
- [ ] Performance monitoring enabled

---

This documentation provides a comprehensive overview of the Members Page implementation, covering all aspects from database design to real-time messaging integration. For additional support or questions, refer to the individual component files and API documentation. 