-- Agent Handoff System Migration
-- This creates tables and functions for human agent handoff functionality

-- Create agent_handoffs table
CREATE TABLE IF NOT EXISTS agent_handoffs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  
  -- Handoff Details
  trigger_message TEXT NOT NULL, -- The message that triggered handoff (e.g., "001")
  trigger_type VARCHAR(20) DEFAULT 'keyword' CHECK (trigger_type IN ('keyword', 'ai_escalation', 'manual', 'timeout')),
  priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  
  -- Status Management
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'active', 'completed', 'cancelled', 'timeout')),
  
  -- Agent Assignment
  assigned_agent_id UUID NULL, -- Human agent who claimed/was assigned
  assigned_agent_name VARCHAR(255) NULL, -- Human agent display name
  assigned_at TIMESTAMP WITH TIME ZONE NULL,
  
  -- Session Management
  session_started_at TIMESTAMP WITH TIME ZONE NULL,
  session_ended_at TIMESTAMP WITH TIME ZONE NULL,
  session_duration_minutes INTEGER NULL, -- Calculated field
  
  -- Metadata
  handoff_reason TEXT NULL, -- Why was this escalated?
  customer_context JSONB DEFAULT '{}', -- Customer info snapshot at handoff time
  conversation_id UUID NULL, -- Reference to the triggering conversation
  
  -- Workflow Integration
  n8n_workflow_id VARCHAR(255) NULL,
  
  -- Analytics & Tracking
  response_time_minutes INTEGER NULL, -- Time from creation to first agent response
  resolution_time_minutes INTEGER NULL, -- Time from creation to completion
  customer_satisfaction_score INTEGER NULL CHECK (customer_satisfaction_score BETWEEN 1 AND 5),
  
  -- Notes & Resolution
  agent_notes TEXT NULL,
  resolution_summary TEXT NULL,
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_date TIMESTAMP WITH TIME ZONE NULL,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create human_agents table for agent management
CREATE TABLE IF NOT EXISTS human_agents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) NULL,
  
  -- Agent Status
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'busy', 'away', 'offline')),
  max_concurrent_chats INTEGER DEFAULT 3,
  current_active_chats INTEGER DEFAULT 0,
  
  -- Specializations
  specializations TEXT[] DEFAULT '{}', -- Array of specialties like ['fitness', 'nutrition', 'billing']
  languages TEXT[] DEFAULT '{english}',
  
  -- Shifts & Availability
  working_hours JSONB DEFAULT '{}', -- Store schedule data
  timezone VARCHAR(50) DEFAULT 'UTC',
  
  -- Performance Metrics
  total_handoffs_handled INTEGER DEFAULT 0,
  average_response_time_minutes DECIMAL(5,2) DEFAULT 0,
  average_resolution_time_minutes DECIMAL(5,2) DEFAULT 0,
  customer_satisfaction_avg DECIMAL(3,2) DEFAULT 0,
  
  -- Authentication
  last_login TIMESTAMP WITH TIME ZONE NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create handoff_messages table for human agent conversations
CREATE TABLE IF NOT EXISTS handoff_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  handoff_id UUID REFERENCES agent_handoffs(id) ON DELETE CASCADE,
  
  -- Message Details
  message_type VARCHAR(10) NOT NULL CHECK (message_type IN ('text', 'audio', 'image', 'file')),
  content TEXT NOT NULL,
  direction VARCHAR(10) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  
  -- Sender Information
  sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('customer', 'agent', 'system')),
  sender_id UUID NULL, -- agent_id if sent by agent, customer_id if customer, null if system
  sender_name VARCHAR(255) NULL,
  
  -- WhatsApp Integration
  whatsapp_message_id VARCHAR(255) NULL,
  delivery_status VARCHAR(20) DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'read', 'failed')),
  
  -- Timestamps
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  delivered_at TIMESTAMP WITH TIME ZONE NULL,
  read_at TIMESTAMP WITH TIME ZONE NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_handoffs_customer ON agent_handoffs(customer_id);
CREATE INDEX IF NOT EXISTS idx_agent_handoffs_status ON agent_handoffs(status);
CREATE INDEX IF NOT EXISTS idx_agent_handoffs_assigned_agent ON agent_handoffs(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_handoffs_created_at ON agent_handoffs(created_at);
CREATE INDEX IF NOT EXISTS idx_agent_handoffs_priority ON agent_handoffs(priority);

CREATE INDEX IF NOT EXISTS idx_human_agents_status ON human_agents(status);
CREATE INDEX IF NOT EXISTS idx_human_agents_email ON human_agents(email);

CREATE INDEX IF NOT EXISTS idx_handoff_messages_handoff ON handoff_messages(handoff_id);
CREATE INDEX IF NOT EXISTS idx_handoff_messages_sent_at ON handoff_messages(sent_at);

-- Create triggers for updated_at
CREATE TRIGGER update_agent_handoffs_updated_at BEFORE UPDATE ON agent_handoffs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_human_agents_updated_at BEFORE UPDATE ON human_agents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically calculate session duration
CREATE OR REPLACE FUNCTION calculate_session_duration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.session_ended_at IS NOT NULL AND NEW.session_started_at IS NOT NULL THEN
    NEW.session_duration_minutes = EXTRACT(EPOCH FROM (NEW.session_ended_at - NEW.session_started_at)) / 60;
  END IF;
  
  IF NEW.status = 'completed' AND NEW.response_time_minutes IS NULL AND NEW.assigned_at IS NOT NULL THEN
    NEW.response_time_minutes = EXTRACT(EPOCH FROM (NEW.assigned_at - NEW.created_at)) / 60;
  END IF;
  
  IF NEW.status = 'completed' AND NEW.resolution_time_minutes IS NULL THEN
    NEW.resolution_time_minutes = EXTRACT(EPOCH FROM (NEW.updated_at - NEW.created_at)) / 60;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger for session calculations
CREATE TRIGGER calculate_handoff_metrics BEFORE UPDATE ON agent_handoffs
  FOR EACH ROW EXECUTE FUNCTION calculate_session_duration();

-- Create function to update agent active chat count
CREATE OR REPLACE FUNCTION update_agent_chat_count()
RETURNS TRIGGER AS $$
BEGIN
  -- When handoff becomes active, increment agent's active chat count
  IF NEW.status = 'active' AND OLD.status != 'active' AND NEW.assigned_agent_id IS NOT NULL THEN
    UPDATE human_agents 
    SET current_active_chats = current_active_chats + 1
    WHERE id = NEW.assigned_agent_id;
  END IF;
  
  -- When handoff ends, decrement agent's active chat count
  IF NEW.status IN ('completed', 'cancelled') AND OLD.status = 'active' AND NEW.assigned_agent_id IS NOT NULL THEN
    UPDATE human_agents 
    SET current_active_chats = GREATEST(current_active_chats - 1, 0),
        total_handoffs_handled = total_handoffs_handled + 1
    WHERE id = NEW.assigned_agent_id;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger for agent metrics
CREATE TRIGGER update_agent_metrics AFTER UPDATE ON agent_handoffs
  FOR EACH ROW EXECUTE FUNCTION update_agent_chat_count();

-- Insert some sample human agents for testing
INSERT INTO human_agents (name, email, specializations, working_hours) VALUES
('Sarah Johnson', 'sarah@gympro.com', ARRAY['fitness', 'general'], '{"monday": {"start": "09:00", "end": "17:00"}, "tuesday": {"start": "09:00", "end": "17:00"}}'),
('Mike Chen', 'mike@gympro.com', ARRAY['nutrition', 'billing'], '{"monday": {"start": "10:00", "end": "18:00"}, "tuesday": {"start": "10:00", "end": "18:00"}}'),
('Lisa Rodriguez', 'lisa@gympro.com', ARRAY['fitness', 'classes'], '{"monday": {"start": "08:00", "end": "16:00"}, "tuesday": {"start": "08:00", "end": "16:00"}}')
ON CONFLICT (email) DO NOTHING; 