"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Zap, Calendar, Mail, Phone, Plus, Edit, Save, TestTube, AlertCircle, CheckCircle, Copy } from "lucide-react"

interface MessageTemplate {
  id: string
  name: string
  trigger: string
  message: string
  isActive: boolean
  category: "greeting" | "booking" | "confirmation" | "reminder" | "general"
}

interface BusinessHours {
  day: string
  isOpen: boolean
  openTime: string
  closeTime: string
}

interface AISettings {
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  fallbackMessage: string
}

interface WorkflowTrigger {
  id: string
  name: string
  type: "keyword" | "time" | "event"
  condition: string
  action: string
  isActive: boolean
}

export function WorkflowConfiguration() {
  const [activeTab, setActiveTab] = useState("templates")
  const [isSaving, setIsSaving] = useState(false)
  const [isTestingTemplate, setIsTestingTemplate] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null)

  // Mock data - in real app, this would come from Supabase
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>([
    {
      id: "1",
      name: "Welcome Message",
      trigger: "first_contact",
      message:
        "Hi! Welcome to our salon! I'm here to help you book appointments and answer any questions. How can I assist you today?",
      isActive: true,
      category: "greeting",
    },
    {
      id: "2",
      name: "Booking Confirmation",
      trigger: "appointment_booked",
      message:
        "Perfect! Your appointment for {service} is confirmed for {date} at {time}. We'll send you a reminder 24 hours before. See you soon!",
      isActive: true,
      category: "confirmation",
    },
    {
      id: "3",
      name: "Appointment Reminder",
      trigger: "24_hours_before",
      message:
        "Hi {name}! This is a friendly reminder about your {service} appointment tomorrow at {time}. Reply CONFIRM to confirm or RESCHEDULE if you need to change it.",
      isActive: true,
      category: "reminder",
    },
  ])

  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([
    { day: "Monday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Tuesday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Wednesday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Thursday", isOpen: true, openTime: "09:00", closeTime: "19:00" },
    { day: "Friday", isOpen: true, openTime: "09:00", closeTime: "19:00" },
    { day: "Saturday", isOpen: true, openTime: "08:00", closeTime: "17:00" },
    { day: "Sunday", isOpen: false, openTime: "10:00", closeTime: "16:00" },
  ])

  const [aiSettings, setAiSettings] = useState<AISettings>({
    model: "gpt-4o",
    temperature: 0.7,
    maxTokens: 500,
    systemPrompt:
      "You are a helpful assistant for a hair salon. You can help customers book appointments, answer questions about services, and provide general information. Always be friendly, professional, and helpful.",
    fallbackMessage:
      "I'm sorry, I didn't understand that. Could you please rephrase your question or type 'help' to see what I can assist you with?",
  })

  const [workflowTriggers, setWorkflowTriggers] = useState<WorkflowTrigger[]>([
    {
      id: "1",
      name: "Keyword: Book Appointment",
      type: "keyword",
      condition: "book, appointment, schedule",
      action: "start_booking_flow",
      isActive: true,
    },
    {
      id: "2",
      name: "Daily Summary Email",
      type: "time",
      condition: "18:00",
      action: "send_daily_summary",
      isActive: true,
    },
    {
      id: "3",
      name: "New Customer Welcome",
      type: "event",
      condition: "first_message",
      action: "send_welcome_template",
      isActive: true,
    },
  ])

  const [services] = useState([
    { name: "Hair Cut", duration: 45, price: 65 },
    { name: "Hair Color", duration: 120, price: 120 },
    { name: "Hair Cut & Color", duration: 150, price: 160 },
    { name: "Styling", duration: 30, price: 45 },
    { name: "Treatment", duration: 60, price: 80 },
  ])

  const handleSaveConfiguration = async () => {
    setIsSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsSaving(false)
    // Show success message
  }

  const handleTestTemplate = async (template: MessageTemplate) => {
    setIsTestingTemplate(true)
    // Simulate testing the template
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsTestingTemplate(false)
    // Show test result
  }

  const getCategoryBadge = (category: MessageTemplate["category"]) => {
    const colors = {
      greeting: "bg-blue-100 text-blue-800",
      booking: "bg-green-100 text-green-800",
      confirmation: "bg-purple-100 text-purple-800",
      reminder: "bg-orange-100 text-orange-800",
      general: "bg-gray-100 text-gray-800",
    }

    return (
      <Badge className={colors[category]} variant="secondary">
        {category}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Workflow Configuration</h2>
          <p className="text-muted-foreground">Configure and customize your automation workflows</p>
        </div>
        <Button onClick={handleSaveConfiguration} disabled={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? "Saving..." : "Save All Changes"}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="hours">Business Hours</TabsTrigger>
          <TabsTrigger value="ai">AI Settings</TabsTrigger>
          <TabsTrigger value="triggers">Triggers</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Message Templates</h3>
              <p className="text-sm text-muted-foreground">
                Create and manage automated message templates for different scenarios
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Template
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Message Template</DialogTitle>
                  <DialogDescription>Create a new automated message template for your workflows</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="template-name">Template Name</Label>
                      <Input id="template-name" placeholder="e.g., Welcome Message" />
                    </div>
                    <div>
                      <Label htmlFor="template-category">Category</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="greeting">Greeting</SelectItem>
                          <SelectItem value="booking">Booking</SelectItem>
                          <SelectItem value="confirmation">Confirmation</SelectItem>
                          <SelectItem value="reminder">Reminder</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="template-trigger">Trigger Condition</Label>
                    <Input id="template-trigger" placeholder="e.g., first_contact, appointment_booked" />
                  </div>
                  <div>
                    <Label htmlFor="template-message">Message Content</Label>
                    <Textarea
                      id="template-message"
                      placeholder="Enter your message template here. Use {variables} for dynamic content."
                      rows={4}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch id="template-active" />
                    <Label htmlFor="template-active">Active</Label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline">Cancel</Button>
                    <Button>Create Template</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {messageTemplates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      {getCategoryBadge(template.category)}
                      {template.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTestTemplate(template)}
                        disabled={isTestingTemplate}
                      >
                        <TestTube className="w-3 h-3 mr-1" />
                        Test
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="w-3 h-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    Trigger: <code className="bg-muted px-1 rounded">{template.trigger}</code>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm">{template.message}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="hours" className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">Business Hours</h3>
            <p className="text-sm text-muted-foreground">
              Set your business hours to control when automated responses are sent
            </p>
          </div>

          <div className="space-y-4">
            {businessHours.map((day, index) => (
              <Card key={day.day}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-20">
                        <Label className="font-medium">{day.day}</Label>
                      </div>
                      <Switch
                        checked={day.isOpen}
                        onCheckedChange={(checked) => {
                          const newHours = [...businessHours]
                          newHours[index].isOpen = checked
                          setBusinessHours(newHours)
                        }}
                      />
                      <span className="text-sm text-muted-foreground">{day.isOpen ? "Open" : "Closed"}</span>
                    </div>

                    {day.isOpen && (
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={day.openTime}
                          onChange={(e) => {
                            const newHours = [...businessHours]
                            newHours[index].openTime = e.target.value
                            setBusinessHours(newHours)
                          }}
                          className="w-32"
                        />
                        <span className="text-muted-foreground">to</span>
                        <Input
                          type="time"
                          value={day.closeTime}
                          onChange={(e) => {
                            const newHours = [...businessHours]
                            newHours[index].closeTime = e.target.value
                            setBusinessHours(newHours)
                          }}
                          className="w-32"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">After Hours Settings</CardTitle>
              <CardDescription>
                Configure what happens when customers contact you outside business hours
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch id="after-hours-response" />
                <Label htmlFor="after-hours-response">Send automatic after-hours response</Label>
              </div>
              <div>
                <Label htmlFor="after-hours-message">After Hours Message</Label>
                <Textarea
                  id="after-hours-message"
                  placeholder="Thank you for contacting us! We're currently closed but will respond during our next business hours..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">AI Settings</h3>
            <p className="text-sm text-muted-foreground">Configure your AI assistant behavior and responses</p>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Model Configuration</CardTitle>
                <CardDescription>Choose and configure your AI model settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ai-model">AI Model</Label>
                    <Select
                      value={aiSettings.model}
                      onValueChange={(value) => setAiSettings({ ...aiSettings, model: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4o">GPT-4o (Recommended)</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="temperature">Creativity Level</Label>
                    <Select
                      value={aiSettings.temperature.toString()}
                      onValueChange={(value) => setAiSettings({ ...aiSettings, temperature: Number.parseFloat(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0.3">Conservative (0.3)</SelectItem>
                        <SelectItem value="0.7">Balanced (0.7)</SelectItem>
                        <SelectItem value="1.0">Creative (1.0)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="max-tokens">Max Response Length</Label>
                  <Input
                    id="max-tokens"
                    type="number"
                    value={aiSettings.maxTokens}
                    onChange={(e) => setAiSettings({ ...aiSettings, maxTokens: Number.parseInt(e.target.value) })}
                    min="100"
                    max="1000"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Recommended: 500 tokens (approximately 375 words)
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">System Prompt</CardTitle>
                <CardDescription>Define how your AI assistant should behave and respond</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={aiSettings.systemPrompt}
                  onChange={(e) => setAiSettings({ ...aiSettings, systemPrompt: e.target.value })}
                  rows={6}
                  placeholder="Enter your system prompt here..."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Fallback Settings</CardTitle>
                <CardDescription>What to do when the AI can't understand or respond</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="fallback-message">Fallback Message</Label>
                  <Textarea
                    id="fallback-message"
                    value={aiSettings.fallbackMessage}
                    onChange={(e) => setAiSettings({ ...aiSettings, fallbackMessage: e.target.value })}
                    rows={3}
                    placeholder="Message to send when AI can't understand..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="triggers" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Workflow Triggers</h3>
              <p className="text-sm text-muted-foreground">Configure when and how your workflows are triggered</p>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Trigger
            </Button>
          </div>

          <div className="grid gap-4">
            {workflowTriggers.map((trigger) => (
              <Card key={trigger.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-base">{trigger.name}</CardTitle>
                      <Badge variant="outline" className="capitalize">
                        {trigger.type}
                      </Badge>
                      {trigger.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={trigger.isActive}
                        onCheckedChange={(checked) => {
                          const newTriggers = workflowTriggers.map((t) =>
                            t.id === trigger.id ? { ...t, isActive: checked } : t,
                          )
                          setWorkflowTriggers(newTriggers)
                        }}
                      />
                      <Button size="sm" variant="outline">
                        <Edit className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-muted-foreground">Condition</Label>
                      <p className="font-mono bg-muted p-2 rounded mt-1">{trigger.condition}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Action</Label>
                      <p className="font-mono bg-muted p-2 rounded mt-1">{trigger.action}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">Integration Settings</h3>
            <p className="text-sm text-muted-foreground">Configure your external service integrations</p>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-green-600" />
                  WhatsApp Business API
                </CardTitle>
                <CardDescription>Configure your WhatsApp integration settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Connected</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                </div>
                <div>
                  <Label htmlFor="whatsapp-number">Business Phone Number</Label>
                  <Input id="whatsapp-number" value="+1 (555) 123-4567" disabled />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="whatsapp-webhooks" defaultChecked />
                  <Label htmlFor="whatsapp-webhooks">Enable webhook notifications</Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Google Calendar
                </CardTitle>
                <CardDescription>Sync appointments with your Google Calendar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Connected</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                </div>
                <div>
                  <Label htmlFor="calendar-id">Calendar ID</Label>
                  <Input id="calendar-id" value="salon@business.com" disabled />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="calendar-sync" defaultChecked />
                  <Label htmlFor="calendar-sync">Auto-sync appointments</Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-red-600" />
                  Gmail Integration
                </CardTitle>
                <CardDescription>Send email notifications and summaries</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-sm">Connection Error</span>
                  </div>
                  <Badge variant="destructive">Error</Badge>
                </div>
                <div>
                  <Label htmlFor="gmail-account">Gmail Account</Label>
                  <Input id="gmail-account" value="notifications@salon.com" />
                </div>
                <Button variant="outline">Reconnect Gmail</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  n8n Workflow Engine
                </CardTitle>
                <CardDescription>Core automation engine settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Connected</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                </div>
                <div>
                  <Label htmlFor="n8n-url">n8n Instance URL</Label>
                  <Input id="n8n-url" value="https://n8n.salon-automation.com" disabled />
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-muted-foreground">Active Workflows</Label>
                    <p className="font-medium">3</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Total Executions</Label>
                    <p className="font-medium">1,247</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
