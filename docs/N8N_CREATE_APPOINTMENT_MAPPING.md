# n8n Create Appointment Node - Field Mapping Guide

## Database Table: `appointments`

Based on your Supabase schema, here's the exact field mapping for the "Create Appointment" node:

### Required Fields Configuration

| n8n Field Name | Database Column | Data Type | Example Value | AI Agent Source |
|---|---|---|---|---|
| `customer_id` | `customer_id` | UUID | `c34d3faa-1757-47ed-865f-d5c13249db44` | `{{ $('Get a row').item.json.id }}` |
| `service_type` | `service_type` | VARCHAR(100) | `Personal Training` | From AI Agent analysis |
| `appointment_date` | `appointment_date` | TIMESTAMP | `2025-08-23T10:00:00Z` | From AI Agent parsing |
| `scheduled_at` | `scheduled_at` | TIMESTAMP | `2025-08-23T10:00:00Z` | Same as appointment_date |
| `status` | `status` | VARCHAR(20) | `scheduled` | Default value |
| `trainer_id` | `trainer_id` | UUID | `a1b2c3d4-...` | From Available Trainer tool |
| `notes` | `notes` | TEXT | `Customer prefers morning sessions` | From AI Agent analysis |
| `google_calendar_id` | `google_calendar_id` | VARCHAR(255) | `cal_event_123...` | From Create Event response |

### Auto-Generated Fields (Don't Configure)
- `id` - Auto-generated UUID primary key
- `created_at` - Auto timestamp (NOW())
- `updated_at` - Auto timestamp (NOW())

## n8n Node Configuration

### In the "Create Appointment" node:

1. **Credential**: Select your Supabase credential (GYM PRO)
2. **Resource**: Row
3. **Operation**: Create
4. **Table Name**: `appointments`

### Field Values Configuration:

```javascript
// customer_id
{{ $('Get a row').item.json.id }}

// service_type (from AI Agent)
{{ $fromAI('service_type', 'The type of service requested', 'string') }}

// appointment_date (from AI Agent)
{{ $fromAI('appointment_date', 'The appointment date and time in ISO format', 'string') }}

// scheduled_at (same as appointment_date)
{{ $fromAI('scheduled_at', 'The scheduled date and time in ISO format', 'string') }}

// status (default)
scheduled

// trainer_id (from AI Agent)
{{ $fromAI('trainer_id', 'The UUID of the assigned trainer', 'string') }}

// notes (from AI Agent)
{{ $fromAI('notes', 'Any special notes or customer preferences', 'string') }}

// google_calendar_id (from Create Event)
{{ $fromAI('google_calendar_id', 'The Google Calendar event ID', 'string') }}
```

## Validation Constraints

### Status Field Values (CHECK constraint):
- ✅ `scheduled`
- ✅ `completed` 
- ✅ `cancelled`
- ❌ Any other value will cause database error

### Field Length Limits:
- `service_type`: 100 characters maximum
- `status`: 20 characters maximum  
- `google_calendar_id`: 255 characters maximum
- `notes`: No limit (TEXT field)

### Required Fields:
- ✅ `customer_id` (NOT NULL)
- ✅ `service_type` (NOT NULL)
- ✅ `appointment_date` (NOT NULL)
- ✅ `scheduled_at` (NOT NULL)
- ⚠️ All other fields are optional

## Foreign Key Relationships

### customer_id → customers.id
- Must reference existing customer
- ON DELETE CASCADE (if customer deleted, appointments deleted)

### trainer_id → trainers.id  
- Must reference existing trainer
- Can be NULL (no trainer assigned)

## Index Optimization

The table has indexes on:
- `customer_id` (for fast customer lookups)
- `scheduled_at` (for time-based queries)
- `status` (for status filtering)

## Common Issues & Solutions

### Issue: "violates check constraint"
**Cause**: Invalid status value
**Solution**: Ensure status is exactly "scheduled", "completed", or "cancelled"

### Issue: "violates foreign key constraint"
**Cause**: Invalid customer_id or trainer_id
**Solution**: Verify UUIDs exist in respective tables

### Issue: "value too long for type"
**Cause**: Field exceeds character limits
**Solution**: Truncate service_type (100), status (20), or google_calendar_id (255)

### Issue: "null value in column violates not-null constraint"  
**Cause**: Missing required field
**Solution**: Ensure customer_id, service_type, appointment_date, and scheduled_at are provided

## Testing Values

For testing purposes, you can use these sample values:

```json
{
  "customer_id": "c34d3faa-1757-47ed-865f-d5c13249db44",
  "service_type": "Personal Training", 
  "appointment_date": "2025-08-23T10:00:00Z",
  "scheduled_at": "2025-08-23T10:00:00Z",
  "status": "scheduled",
  "trainer_id": "550e8400-e29b-41d4-a716-446655440000",
  "notes": "Customer prefers upper body focus",
  "google_calendar_id": "event_123456789"
}
``` 