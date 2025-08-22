# n8n Supabase Node Configuration - Handoff Messages

## 🎯 **Node Setup**
- **Operation**: Insert
- **Table**: `handoff_messages`

## 📋 **Required Field Mappings**

### **1. handoff_id** (UUID)
```
{{ null }}
```
**Note**: We'll set this to `null` for now since we need to create the handoff record first

### **2. message_type** (VARCHAR - REQUIRED)
```
text
```
**Options**: `text`, `audio`, `image`, `file`

### **3. content** (TEXT - REQUIRED)
```
{{ $json.messages[0].text.body }}
```
**Description**: The actual message content from WhatsApp

### **4. direction** (VARCHAR - REQUIRED)
```
inbound
```
**Options**: `inbound`, `outbound`

### **5. sender_type** (VARCHAR - REQUIRED)
```
customer
```
**Options**: `customer`, `agent`, `system`

### **6. sender_id** (UUID)
```
{{ null }}
```
**Note**: Customer UUID (we can set to null for now)

### **7. sender_name** (VARCHAR)
```
{{ $json.name }}
```
**Description**: Customer name from WhatsApp

### **8. whatsapp_message_id** (VARCHAR)
```
{{ $json.messages[0].id }}
```
**Description**: WhatsApp message ID for tracking

### **9. delivery_status** (VARCHAR)
```
pending
```
**Options**: `pending`, `sent`, `delivered`, `read`, `failed`

## 🔧 **Complete Configuration Example**

| Field Name | Value | Type |
|------------|-------|------|
| `handoff_id` | `{{ null }}` | UUID |
| `message_type` | `text` | String |
| `content` | `{{ $json.messages[0].text.body }}` | String |
| `direction` | `inbound` | String |
| `sender_type` | `customer` | String |
| `sender_id` | `{{ null }}` | UUID |
| `sender_name` | `{{ $json.name }}` | String |
| `whatsapp_message_id` | `{{ $json.messages[0].id }}` | String |
| `delivery_status` | `pending` | String |

## ⚠️ **Important Notes**

1. **handoff_id is NULL**: We're setting this to null because we need to create the `agent_handoffs` record first
2. **Auto-filled fields**: `id`, `sent_at`, `delivered_at`, `read_at` are auto-generated
3. **Customer identification**: We're using the name from WhatsApp data

## 🔄 **Workflow Order**

1. **Check trigger message** ("001")
2. **Insert handoff_messages record** (this node)
3. **Create agent_handoffs record** (separate node)
4. **Update handoff_messages with handoff_id** (optional)
5. **Send acknowledgment** to customer

## 🎯 **Next Steps**

After this node works, we'll need to:
1. Create an `agent_handoffs` record
2. Link them together with the handoff_id
3. Send acknowledgment message back to customer

---

# 🎯 **Second Node: agent_handoffs Table**

## **Node Setup**
- **Operation**: Insert
- **Table**: `agent_handoffs`

## 📋 **Required Field Mappings for agent_handoffs**

### **Essential Fields:**

| Field Name | Value | Description |
|------------|-------|-------------|
| `customer_id` | `{{ null }}` | Customer UUID (we'll set to null for now) |
| `trigger_message` | `{{ $json.messages[0].text.body }}` | The "001" message |
| `trigger_type` | `keyword` | Fixed value |
| `priority` | `medium` | Default priority |
| `status` | `pending` | Initial status |
| `handoff_reason` | `Customer requested human agent via keyword` | Explanation |
| `customer_context` | `{{ JSON.stringify({phone: $json.messages[0].from, name: $json.name, timestamp: $json.messages[0].timestamp}) }}` | Customer info snapshot |

### **Leave Empty/Auto:**
- `id` (auto-generated)
- `assigned_agent_id` (null)
- `assigned_agent_name` (null)
- `assigned_at` (null)
- `session_started_at` (null)
- `session_ended_at` (null)
- `created_at` (auto)
- `updated_at` (auto)

## 🔗 **Step 3: Link the Records (Optional)**

After creating both records, you can add a third Supabase node to update the `handoff_messages` record with the `handoff_id`:

- **Operation**: `Update`
- **Table**: `handoff_messages`
- **Where**: `whatsapp_message_id = {{ $("handoff_messages_node").first().json.whatsapp_message_id }}`
- **Set**: `handoff_id = {{ $("agent_handoffs_node").first().json.id }}`

## 📱 **Step 4: Send Acknowledgment Message**

Add a WhatsApp Business node to confirm the handoff:

```
Hi {{ $json.name }}! 👋

Your request has been received and you've been connected to our human support team. 

An agent will respond to you shortly. Thank you for your patience! 🙏

Reference: {{ $("agent_handoffs_node").first().json.id.slice(0,8) }}
``` 