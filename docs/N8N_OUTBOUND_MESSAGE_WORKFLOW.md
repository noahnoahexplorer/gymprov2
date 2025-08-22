# n8n Outbound Message Workflow

## 🎯 **Purpose**
This workflow handles outbound WhatsApp messages sent by human agents to customers during handoff sessions.

## 🔗 **Workflow Setup**

### **1. Webhook Trigger Node**
- **Webhook URL**: `/webhook/send-whatsapp-message`
- **HTTP Method**: `POST`
- **Authentication**: `None` (or configure as needed)

### **2. Expected Payload**
```json
{
  "to": "601139102046",
  "message": "Hello! I'm here to help you with your request.",
  "agentName": "Sarah Johnson",
  "handoffId": "uuid-here",
  "messageId": "uuid-here"
}
```

### **3. WhatsApp Business Node**
- **Operation**: `Send a Text Message`
- **To**: `{{ $json.to }}`
- **Message**: `{{ $json.message }}`

### **4. Optional: Update Message Status**
Add a Supabase node to update the message delivery status:

- **Operation**: `Update`
- **Table**: `handoff_messages`
- **Where**: `id = {{ $json.messageId }}`
- **Set**: 
  - `delivery_status = "delivered"`
  - `delivered_at = {{ new Date().toISOString() }}`

## 🔧 **Complete Node Configuration**

### **Node 1: Webhook Trigger**
```
Name: Agent Message Webhook
Webhook URL: http://your-n8n-domain:5678/webhook/send-whatsapp-message
HTTP Method: POST
Response Mode: Return JSON
```

### **Node 2: WhatsApp Business**
```
Operation: Send a Text Message
To: {{ $json.to }}
Message: {{ $json.message }}
```

### **Node 3: Supabase Update (Optional)**
```
Operation: Update
Table: handoff_messages
Filter:
  Field: id
  Value: {{ $json.messageId }}
Update:
  delivery_status: delivered
  delivered_at: {{ new Date().toISOString() }}
```

## 🧪 **Testing**

Test the workflow by sending a POST request:

```bash
curl -X POST http://localhost:5678/webhook/send-whatsapp-message \
  -H "Content-Type: application/json" \
  -d '{
    "to": "601139102046",
    "message": "Test message from agent",
    "agentName": "Test Agent",
    "handoffId": "test-id",
    "messageId": "test-message-id"
  }'
```

## ⚙️ **Environment Variable**

Add this to your `.env.local` file:

```
N8N_OUTBOUND_MESSAGE_WEBHOOK_URL=http://localhost:5678/webhook/send-whatsapp-message
```

## 🔄 **Workflow Flow**

1. **Agent types message** in dashboard
2. **Frontend calls** `/api/handoffs/send-message`
3. **API saves message** to database
4. **API calls n8n webhook** with message data
5. **n8n sends WhatsApp message** via WhatsApp Business API
6. **n8n updates message status** (optional)
7. **Real-time updates** show message in dashboard

## 🎯 **Next Steps**

1. Create this workflow in your n8n instance
2. Update the webhook URL in your environment variables
3. Test the complete agent messaging flow 