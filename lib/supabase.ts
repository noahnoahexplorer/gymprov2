import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types for the CRM system
export interface Customer {
  id: string
  phone: string
  name?: string
  email?: string
  preferences?: Record<string, any>
  created_at: string
  updated_at: string
  last_interaction?: string
  total_appointments?: number
  status: "active" | "inactive"
  membership_type?: string
  membership_start_date?: string
  emergency_contact?: string
  fitness_goals?: string[]
  chat_handler: "ai_agent" | "human"
}

export interface Conversation {
  id: string
  customer_id: string
  message_type: "text" | "audio" | "image"
  content: string
  direction: "inbound" | "outbound"
  processed_at: string
  ai_response?: string
  workflow_id?: string
}

export interface Appointment {
  id: string
  customer_id: string
  service_type: string
  scheduled_at: string
  status: "scheduled" | "completed" | "cancelled" | "no_show"
  notes?: string
  google_calendar_id?: string
  trainer_id?: string
  created_at: string
}

export interface WorkflowStatus {
  id: string
  workflow_name: string
  n8n_workflow_id: string
  status: "active" | "inactive" | "error"
  last_execution?: string
  execution_count: number
  error_message?: string
  updated_at: string
}

// Gym-specific interfaces
export interface Trainer {
  id: string
  name: string
  email?: string
  phone?: string
  specializations: string[]
  certification_level: string
  hourly_rate: number
  availability: Record<string, any>
  created_at: string
  updated_at: string
  status: "active" | "inactive"
}

export interface GymClass {
  id: string
  class_name: string
  instructor_id: string
  class_type: string
  duration_minutes: number
  max_capacity: number
  scheduled_at: string
  status: "scheduled" | "completed" | "cancelled"
  created_at: string
}

export interface ClassBooking {
  id: string
  customer_id: string
  class_id: string
  booking_status: "confirmed" | "cancelled" | "attended" | "no_show"
  booked_at: string
}
