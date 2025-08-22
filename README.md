# 🏋️ GymFlow - Intelligent Gym Management & WhatsApp Automation Platform

**GymFlow** is a comprehensive gym management system with intelligent WhatsApp automation, built with Next.js 15 and powered by Supabase and n8n workflows.

## ✨ Features

### 🤖 **Intelligent WhatsApp Automation**
- **Real-time WhatsApp integration** via n8n workflows
- **AI-powered responses** for customer inquiries
- **WhatsApp-like chat interface** for staff communications
- **Automated appointment reminders** and confirmations
- **Message status tracking** (sent, delivered, read)

### 👥 **Customer Management**
- **Comprehensive customer profiles** with fitness goals and preferences
- **Conversation history** with WhatsApp integration
- **Appointment tracking** and management
- **Membership management** with different tiers
- **Real-time search and filtering**

### 📊 **Analytics Dashboard**
- **Real-time metrics** for member engagement
- **Conversation analytics** and response times
- **Appointment trends** and booking patterns
- **Workflow performance** monitoring
- **Interactive charts** with Recharts

### ⚙️ **Workflow Configuration**
- **n8n workflow management** directly from the UI
- **Webhook testing** and monitoring
- **Automated class bookings** and cancellations
- **Smart notification system**

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Automation**: n8n workflows
- **Charts**: Recharts
- **Icons**: Lucide React

## 📋 Prerequisites

- **Node.js 18+** and npm/yarn/pnpm
- **Supabase account** with PostgreSQL database
- **n8n instance** (cloud or self-hosted)
- **WhatsApp Business API** credentials

## ⚡ Quick Start

### 1. **Clone & Install**
```bash
git clone https://github.com/noahnoahexplorer/gympro.git
cd gympro
npm install
```

### 2. **Environment Setup**
Create `.env.local`:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# n8n Configuration
N8N_BASE_URL=https://your-n8n-instance.com
N8N_API_KEY=your_n8n_api_key
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/whatsapp-send-message

# WhatsApp Business API
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
```

### 3. **Database Setup**
Run the SQL scripts in your Supabase SQL editor:
```bash
# Run in order:
scripts/001_initial_schema.sql
scripts/002_gym_schema_update.sql
```

### 4. **n8n Workflow Setup**
1. Import the workflow: `docs/n8n-workflow-whatsapp.json`
2. Follow the setup guide: `docs/n8n-whatsapp-setup.md`
3. Configure WhatsApp Business API credentials

### 5. **Start Development**
```bash
npm run dev
```

Visit `http://localhost:3000` 🎉

## 📁 Project Structure

```
gympro/
├── app/                     # Next.js App Router
│   ├── api/                 # API routes
│   │   ├── n8n/            # n8n integration endpoints
│   │   └── webhooks/        # Webhook handlers
│   ├── customers/           # Customer management page
│   ├── analytics/           # Analytics dashboard
│   └── configuration/       # Workflow config page
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── customer-management.tsx
│   ├── analytics-dashboard.tsx
│   └── workflow-configuration.tsx
├── lib/                     # Utility libraries
│   ├── supabase.ts         # Supabase client & types
│   └── n8n-client.ts       # n8n API client
├── docs/                    # Documentation
└── scripts/                 # Database scripts
```

## 🎯 Key Features

### **WhatsApp Chat Interface**
- Real-time messaging with customers
- Message status indicators (✓ sent, ✓✓ delivered)
- AI response integration
- Chronological message sorting

### **Customer Management**
- Comprehensive customer profiles
- Fitness goals and preferences tracking
- Appointment history and scheduling
- Membership tier management

### **Analytics & Insights**
- Member engagement metrics
- Conversation response times
- Appointment booking trends
- Workflow performance monitoring

### **n8n Automation**
- WhatsApp message automation
- Appointment reminder workflows
- Class booking notifications
- Customer data synchronization

## 🔧 Configuration

### **Supabase Setup**
1. Create a new Supabase project
2. Run the database migration scripts
3. Enable Row Level Security (RLS)
4. Configure API keys in environment

### **n8n Workflows**
1. Import the provided workflow JSON
2. Configure WhatsApp Business API
3. Set up webhook URLs
4. Test the automation flows

### **WhatsApp Business API**
1. Create a WhatsApp Business account
2. Get Phone Number ID and Access Token
3. Configure webhook endpoints
4. Test message sending

## 🚀 Deployment

### **Vercel (Recommended)**
1. Connect your GitHub repository
2. Add environment variables
3. Deploy with zero configuration

### **Other Platforms**
- **Netlify**: Build command `npm run build`
- **Railway**: Automatic deployment from GitHub
- **Docker**: Use provided Dockerfile

## 🛠️ Development

### **Available Scripts**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
```

### **Database Migrations**
```sql
-- Add new migrations to scripts/ directory
-- Run in Supabase SQL editor
-- Update TypeScript types in lib/supabase.ts
```

## 🔐 Security

- **Environment variables** for sensitive data
- **Supabase Row Level Security** enabled
- **API key validation** for n8n endpoints
- **Input sanitization** for all user data

## 📖 Documentation

- **[n8n WhatsApp Setup Guide](docs/n8n-whatsapp-setup.md)** - Complete setup instructions
- **[Workflow JSON](docs/n8n-workflow-whatsapp.json)** - Importable n8n workflow
- **[Database Schema](scripts/)** - SQL migration scripts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- **GitHub Issues**: Report bugs and feature requests
- **Documentation**: Check the `/docs` directory
- **n8n Community**: For workflow-related questions

---

**Made with ❤️ for the fitness community**

*Transform your gym management with intelligent automation! 🚀*
