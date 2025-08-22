# GymPro v2 - Advanced Gym Management System

A comprehensive gym management system with AI-powered customer service, human agent handoff capabilities, and real-time conversation management.

## 🚀 **Features**

### **Customer Management**
- 📊 Complete customer profiles with membership tracking
- 📱 Real-time conversation history
- 🎛️ AI/Human chat handler toggle
- 📅 Appointment scheduling and management
- 🔔 Real-time notifications for new messages

### **AI Agent Integration**
- 🤖 Intelligent conversation handling via n8n
- 📋 Automatic appointment booking
- 🎯 Context-aware responses
- 🔄 Seamless handoff to human agents

### **Human Agent Dashboard**
- 👥 Real-time handoff queue management
- 💬 Live chat interface with customers
- 📊 Performance metrics and analytics
- ✅ Session management and completion tracking

### **Advanced Features**
- 🔄 Real-time data synchronization via Supabase
- 🎨 Modern, responsive UI with Tailwind CSS
- 📱 WhatsApp Business API integration
- 🗓️ Google Calendar integration
- 🔐 Row-level security (RLS) enabled

## 🛠️ **Tech Stack**

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime subscriptions
- **Automation**: n8n workflow automation
- **Communication**: WhatsApp Business API
- **Calendar**: Google Calendar API

## 📋 **Prerequisites**

- Node.js 18+ 
- npm/yarn/pnpm
- Supabase account and project
- n8n instance (local or cloud)
- WhatsApp Business API access

## 🚀 **Quick Start**

### **1. Clone Repository**
```bash
git clone https://github.com/noahnoahexplorer/gymprov2.git
cd gymprov2
```

### **2. Install Dependencies**
```bash
npm install --legacy-peer-deps
# or
yarn install
# or 
pnpm install
```

### **3. Environment Setup**
Create `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
N8N_OUTBOUND_MESSAGE_WEBHOOK_URL=http://localhost:5678/webhook/send-whatsapp-message
```

### **4. Database Setup**
Run the following SQL scripts in your Supabase SQL Editor:

1. `scripts/001_initial_schema.sql` - Base tables
2. `scripts/002_additional_features.sql` - Enhanced features  
3. `scripts/003_agent_handoff_schema.sql` - Human handoff system
4. `scripts/004_add_chat_handler_column.sql` - Chat handler toggle

### **5. Start Development Server**
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Visit `http://localhost:3000`

## 🗂️ **Project Structure**

```
gymprov2/
├── app/                    # Next.js app directory
│   ├── agents/            # Agent dashboard page
│   ├── customers/         # Customer management page
│   ├── api/               # API routes
│   │   └── handoffs/      # Handoff management APIs
│   ├── globals.css        # Global styles
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── agent-dashboard.tsx
│   ├── customer-management.tsx
│   └── sidebar.tsx
├── lib/                  # Utilities and configurations
│   ├── supabase.ts       # Supabase client and types
│   └── utils.ts          # Helper functions
├── scripts/              # Database migration scripts
└── docs/                 # Documentation
```

## 📱 **Pages Overview**

### **Dashboard** (`/`)
- System overview and statistics
- Quick access to all features

### **Members** (`/customers`)
- Customer list and search
- Individual customer profiles
- Conversation history with AI responses
- Chat handler toggle (AI ↔ Human)
- Appointment management

### **Agent Dashboard** (`/agents`)
- Real-time handoff queue
- Live chat with customers
- Session management
- Performance metrics

## 🔧 **n8n Workflow Configuration**

### **Required Workflows**

1. **WhatsApp Inbound Messages**
   - Webhook trigger for incoming messages
   - Customer lookup/creation
   - Chat handler routing (AI vs Human)
   - AI agent processing or handoff creation

2. **Outbound Message Sending**
   - Webhook: `/webhook/send-whatsapp-message`
   - WhatsApp Business API integration
   - Message status tracking

3. **AI Agent Processing**
   - Customer context analysis
   - Available services/trainers lookup
   - Google Calendar integration
   - Appointment creation

## 📊 **Database Schema**

### **Key Tables**
- `customers` - Customer profiles and chat handler settings
- `conversations` - Message history with AI responses
- `appointments` - Booking management
- `agent_handoffs` - Human agent queue
- `handoff_messages` - Agent-customer communication
- `trainers` - Staff management

## 🎛️ **Chat Handler System**

Each customer has a `chat_handler` setting:
- `'ai_agent'` - Messages routed to AI (default)
- `'human'` - Messages create handoff requests

Toggle easily in the Members page customer profile.

## 🔄 **Real-time Features**

- **Live Conversations**: Instant message updates
- **Agent Notifications**: Real-time handoff alerts  
- **Status Changes**: Live appointment and session updates
- **Customer Activity**: Immediate interaction tracking

## 🚀 **Deployment**

### **Vercel (Recommended)**
1. Connect GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on push

### **Other Platforms**
- Build: `npm run build`
- Start: `npm start`
- Configure environment variables on your platform

## 📖 **Documentation**

Detailed documentation available in `/docs/`:
- `MEMBERS_PAGE_DOCUMENTATION.md` - Members page features
- `AI_AGENT_SYSTEM_PROMPT.md` - AI agent configuration
- `CHAT_HANDLER_SYSTEM.md` - Chat routing system
- `N8N_*.md` - n8n workflow guides

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📜 **License**

This project is proprietary software. All rights reserved.

## 🆘 **Support**

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation in `/docs/`
- Review the example configurations

---

**Built with ❤️ for modern gym management**
