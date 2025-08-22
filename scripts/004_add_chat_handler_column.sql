-- Migration: Add chat_handler column to customers table
-- This column determines whether conversations should be handled by AI Agent or Human

-- Add chat_handler column
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS chat_handler VARCHAR(10) NOT NULL DEFAULT 'ai_agent';

-- Add constraint to ensure only valid values
ALTER TABLE public.customers 
ADD CONSTRAINT customers_chat_handler_check 
CHECK (chat_handler IN ('ai_agent', 'human'));

-- Create index for efficient querying
CREATE INDEX IF NOT EXISTS idx_customers_chat_handler 
ON public.customers USING btree (chat_handler) 
TABLESPACE pg_default;

-- Update existing customers to have AI Agent as default
UPDATE public.customers 
SET chat_handler = 'ai_agent' 
WHERE chat_handler IS NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.customers.chat_handler IS 'Determines conversation handler: ai_agent or human';

-- Verify the changes
SELECT 
    column_name, 
    data_type, 
    column_default, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'customers' 
AND column_name = 'chat_handler'; 