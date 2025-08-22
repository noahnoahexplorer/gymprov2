# Chat Handler System

## 🎯 **Overview**
The Chat Handler system allows you to control whether customer conversations are handled by AI Agent or Human Agent on a per-customer basis. This provides flexible conversation management and seamless handoff capabilities.

## 📋 **Database Schema**

### **New Column: `chat_handler`**
```sql
-- Added to customers table
ALTER TABLE public.customers 
ADD COLUMN chat_handler VARCHAR(10) NOT NULL DEFAULT 'ai_agent'
CHECK (chat_handler IN ('ai_agent', 'human'));
```

**Values:**
- `'ai_agent'` - Conversations handled by AI Assistant (default)
- `'human'` - Conversations handled by Human Agent

## 🎛️ **UI Controls**

### **Members Page Toggle**
In the customer overview tab, there's a new "Chat Handler" card with:

- **Visual Indicator**: 
  - 🤖 Blue Bot icon for AI Agent
  - ✅ Green UserCheck icon for Human Agent

- **Toggle Button**: 
  - "Switch to Human" (when AI is active)
  - "Switch to AI" (when Human is active)

- **Real-time Updates**: Changes immediately update the database and UI

## 🔄 **Workflow Integration**

### **Current Behavior**
1. **Customer sends message** → WhatsApp webhook triggers
2. **Check customer's `chat_handler`** setting
3. **Route accordingly**:
   - `ai_agent` → AI Agent processes and responds
   - `human` → Create handoff, notify human agents

### **Future Enhancement** (Recommended Implementation)
```javascript
// In n8n workflow - add this check before AI Agent node
if (customer.chat_handler === 'human') {
  // Route to human handoff creation
  createHandoff(customer.id, message)
} else {
  // Route to AI Agent
  processWithAI(customer.id, message)
}
```

## 🚀 **Use Cases**

### **1. VIP Customer Management**
- Set high-value customers to `human` for personalized service
- Ensure complex inquiries go directly to human agents

### **2. Training & Quality Control**
- Switch customers to `human` during agent training
- Monitor specific conversation flows

### **3. Escalation Management**
- When AI can't resolve an issue → Switch to `human`
- Customer satisfaction concerns → Route to human agent

### **4. Service Recovery**
- Complaints or negative feedback → Immediate human attention
- Complex booking changes → Human agent expertise

## 🎨 **Visual Design**

### **AI Agent Mode**
```
🤖 AI Agent
Conversations handled by AI Assistant
[Switch to Human] Button
```

### **Human Mode**
```
✅ Human Agent  
Conversations handled by Human Agent
[Switch to AI] Button
```

## 📊 **Analytics Potential**

Track conversation quality by handler type:
- Response times: AI vs Human
- Customer satisfaction by handler
- Resolution rates
- Handoff frequency

## 🔧 **Implementation Details**

### **API Function**
```typescript
const updateChatHandler = async (customerId: string, chatHandler: 'ai_agent' | 'human') => {
  await supabase
    .from('customers')
    .update({ 
      chat_handler: chatHandler,
      updated_at: new Date().toISOString()
    })
    .eq('id', customerId)
}
```

### **Database Migration**
Run `scripts/004_add_chat_handler_column.sql` in Supabase SQL Editor:
1. Adds `chat_handler` column
2. Sets default to `'ai_agent'`
3. Adds constraints and indexing
4. Updates existing customers

## 🎯 **Next Steps**

1. **Run Database Migration** in Supabase
2. **Test Toggle Functionality** in Members page
3. **Update n8n Workflow** to respect chat_handler setting
4. **Add Analytics** to track handler performance
5. **Consider Automation Rules** (e.g., auto-switch based on sentiment)

## 🔮 **Future Enhancements**

- **Automatic Switching**: AI detects complex queries → auto-switch to human
- **Time-based Rules**: Business hours → human, after hours → AI
- **Sentiment Analysis**: Negative sentiment → immediate human handoff
- **Skill-based Routing**: Route to specific human agents based on expertise
- **Conversation History**: Show handler changes in conversation timeline 