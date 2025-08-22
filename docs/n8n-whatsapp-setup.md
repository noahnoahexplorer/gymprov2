# 🚀 n8n WhatsApp Integration Setup Guide

This guide explains how to set up n8n workflows to enable actual WhatsApp message sending from your GymFlow application.

## 📋 Prerequisites

1. **n8n Instance**: Running n8n server (self-hosted or cloud)
2. **WhatsApp Business API**: Access to WhatsApp Business API
3. **Webhook URL**: Your GymFlow application webhook endpoint

## 🔧 Required n8n Workflows

### 1. WhatsApp Send Message Workflow

**Workflow Name**: `whatsapp-send-message`

**Trigger**: Webhook Trigger
- URL: `https://your-n8n-instance.com/webhook/whatsapp-send-message`
- HTTP Method: POST

**Expected Payload**:
```json
{
  "phone": "+1234567890",
  "message": "Hello, this is a test message",
  "timestamp": "2024-01-20T10:30:00Z"
}
```

**Workflow Steps**:
1. **Webhook Trigger** - Receives message data
2. **WhatsApp Business Node** - Sends message via WhatsApp API
3. **Database Update Node** (Optional) - Update message status
4. **Webhook Response** - Return success/failure status

### 2. Incoming Message Processor

**Workflow Name**: `process-whatsapp-message`

**Trigger**: WhatsApp webhook for incoming messages

**Workflow Steps**:
1. **WhatsApp Webhook** - Receives incoming messages
2. **Customer Lookup** - Check if customer exists in database
3. **AI Processing** - Process message with AI assistant
4. **Response Generation** - Generate appropriate response
5. **Database Storage** - Store conversation in Supabase
6. **Response Sending** - Send reply back to customer

## 🌐 Environment Variables

Add these to your `.env.local` file:

```bash
# n8n Configuration
N8N_BASE_URL=https://your-n8n-instance.com
N8N_API_KEY=your_n8n_api_key
N8N_WEBHOOK_SECRET=your_webhook_secret_for_security

# WhatsApp Business API (for n8n)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
```

## 📱 WhatsApp Business API Setup

1. **Create Meta Developer Account**
2. **Set up WhatsApp Business API**
3. **Get Access Token and Phone Number ID**
4. **Configure Webhooks** pointing to your n8n instance

## 🔗 Webhook Endpoints

Your GymFlow app provides these endpoints for n8n:

- **POST** `/api/webhooks/n8n` - Receives n8n workflow results
- **POST** `/api/n8n/trigger` - Triggers n8n workflows

## 🧪 Testing the Integration

1. **Test Workflow**: Send a test message from GymFlow customer page
2. **Check Logs**: Monitor n8n execution logs
3. **Verify Delivery**: Confirm WhatsApp message was received
4. **Database Check**: Ensure conversation was stored in Supabase

## 🛠️ Sample n8n Workflow (JSON)

```json
{
  "name": "whatsapp-send-message",
  "nodes": [
    {
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "position": [240, 300],
      "parameters": {
        "httpMethod": "POST",
        "path": "whatsapp-send-message",
        "responseMode": "responseNode"
      }
    },
    {
      "name": "WhatsApp Business",
      "type": "n8n-nodes-base.whatsAppBusiness",
      "position": [460, 300],
      "parameters": {
        "operation": "sendMessage",
        "phoneNumberId": "={{$env.WHATSAPP_PHONE_NUMBER_ID}}",
        "to": "={{$json.body.phone}}",
        "messageType": "text",
        "text": "={{$json.body.message}}"
      }
    },
    {
      "name": "Respond to Webhook",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [680, 300],
      "parameters": {
        "responseBody": "={\"success\": true, \"message\": \"WhatsApp message sent successfully\"}"
      }
    }
  ],
  "connections": {
    "Webhook": {
      "main": [
        [
          {
            "node": "WhatsApp Business",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "WhatsApp Business": {
      "main": [
        [
          {
            "node": "Respond to Webhook",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```

## 🚨 Error Handling

The GymFlow app handles these scenarios:

1. **Database Success, WhatsApp Fail**: Message saved but not sent
2. **Database Fail**: Message not saved, user notified
3. **Network Issues**: Retry mechanism with user feedback
4. **Invalid Phone Numbers**: Validation and error messages

## 📊 Message Status Indicators

- 🕐 **Sending**: Clock icon (spinning)
- ✅ **Delivered**: Single check mark
- ✅✅ **Read**: Double check mark (blue)
- ❌ **Failed**: X mark (red)

## 🔐 Security Best Practices

1. **Webhook Signatures**: Verify webhook signatures
2. **API Keys**: Secure storage of credentials
3. **Rate Limiting**: Implement rate limits for API calls
4. **Input Validation**: Validate all incoming data
5. **Error Logging**: Log errors without exposing sensitive data

## 📞 Support

If you need help setting up n8n workflows:
1. Check n8n documentation
2. Review WhatsApp Business API docs
3. Test with sample payloads
4. Monitor application logs for debugging
