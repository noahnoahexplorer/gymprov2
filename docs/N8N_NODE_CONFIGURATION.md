# n8n Create Appointment Node - Exact Configuration

## Configure Your "Create Appointment" Node

### **Step 1: Basic Settings**
- **Credential**: GYM PRO (your Supabase credential)
- **Resource**: Row
- **Operation**: Create  
- **Table Name**: `appointments`

### **Step 2: Field Mappings**

Configure exactly 8 fields in this order:

#### **Field 1: customer_id**
- **Field Name or ID**: `customer_id`
- **Field Value**: `{{ $json.fieldValues1_Field_Value }}`

#### **Field 2: service_type**  
- **Field Name or ID**: `service_type`
- **Field Value**: `{{ $json.fieldValues2_Field_Value }}`

#### **Field 3: appointment_date**
- **Field Name or ID**: `appointment_date` 
- **Field Value**: `{{ $json.fieldValues3_Field_Value }}`

#### **Field 4: scheduled_at**
- **Field Name or ID**: `scheduled_at`
- **Field Value**: `{{ $json.fieldValues4_Field_Value }}`

#### **Field 5: status**
- **Field Name or ID**: `status`
- **Field Value**: `{{ $json.fieldValues5_Field_Value }}`

#### **Field 6: trainer_id**
- **Field Name or ID**: `trainer_id`
- **Field Value**: `{{ $json.fieldValues6_Field_Value }}`

#### **Field 7: notes**
- **Field Name or ID**: `notes`
- **Field Value**: `{{ $json.fieldValues7_Field_Value }}`

#### **Field 8: google_calendar_id**
- **Field Name or ID**: `google_calendar_id`
- **Field Value**: `{{ $json.fieldValues8_Field_Value }}`

## Expected AI Agent Output Format

Your AI Agent will now output exactly this format:

```json
[
  {
    "fieldValues1_Field_Value": "c34d3faa-1757-47ed-865f-d5c13249db44",
    "fieldValues2_Field_Value": "CrossFit", 
    "fieldValues3_Field_Value": "2025-08-28T07:00:00Z",
    "fieldValues4_Field_Value": "2025-08-28T07:00:00Z",
    "fieldValues5_Field_Value": "scheduled",
    "fieldValues6_Field_Value": "5b7dad01-c447-4aac-8126-c87012f02786",
    "fieldValues7_Field_Value": "CrossFit session with David Chen for Athletic Performance and HIIT",
    "fieldValues8_Field_Value": "cal_20250828_c34d3faa"
  }
]
```

## Database Mapping Result

This will create a database record:

```sql
INSERT INTO appointments (
  customer_id,
  service_type, 
  appointment_date,
  scheduled_at,
  status,
  trainer_id,
  notes,
  google_calendar_id
) VALUES (
  'c34d3faa-1757-47ed-865f-d5c13249db44',
  'CrossFit',
  '2025-08-28T07:00:00Z',
  '2025-08-28T07:00:00Z', 
  'scheduled',
  '5b7dad01-c447-4aac-8126-c87012f02786',
  'CrossFit session with David Chen for Athletic Performance and HIIT',
  'cal_20250828_c34d3faa'
);
```

## Troubleshooting

### **If you get inconsistent field counts:**
1. Check AI Agent system prompt is updated
2. Verify all 8 field mappings are configured in the node
3. Test with a simple booking message

### **If you get wrong field positions:**
1. The AI Agent now uses numbered fields (1-8) consistently
2. Your node should map fieldValues1-8 to the correct database columns
3. Field order is now fixed and will not change

### **If you get placeholder values:**
1. AI Agent will use real UUIDs from tool responses
2. No more "customer.id" placeholders
3. All fields will have actual values

## Testing Commands

Test with these customer messages:
- "book CrossFit tomorrow at 7am"
- "schedule personal training on 30/8 at 2pm"
- "cancel my appointment and book nutrition consultation next week"

Expected result: Always 8 fields with real values, consistent field positions. 