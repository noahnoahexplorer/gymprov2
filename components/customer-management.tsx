"use client"

import { useState, useEffect, useRef } from "react"
import { supabase, type Customer, type Conversation, type Appointment } from "@/lib/supabase"
import { n8nClient } from "@/lib/n8n-client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Search, Filter, MessageSquare, Phone, User, Send, Plus, Eye, Check, CheckCheck, X, Clock, Calendar, Bot, UserCheck, ToggleLeft, ToggleRight } from "lucide-react"

// Component interfaces (for display logic)
interface CustomerDisplay {
  id: string
  name: string
  phone: string
  email?: string
  status: "active" | "inactive"
  lastInteraction: string
  totalAppointments: number
  totalSpent: number
  preferences: string[]
  avatar?: string
  joinDate: string
  membershipType?: string
  fitnessGoals?: string[]
  chat_handler: "ai_agent" | "human"
}

interface ConversationDisplay {
  id: string
  customerId: string
  message: string
  direction: "inbound" | "outbound"
  timestamp: string
  messageType: "text" | "audio" | "image"
  status: "delivered" | "read" | "failed" | "sending"
  aiResponse?: string // Add AI response field
}

interface AppointmentDisplay {
  id: string
  customerId: string
  service: string
  date: string
  status: "scheduled" | "completed" | "cancelled" | "no_show"
  notes?: string
  trainerId?: string
  trainerName?: string
  googleCalendarId?: string
  createdAt: string
}

export function CustomerManagement() {
  const [activeTab, setActiveTab] = useState("customers")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDisplay | null>(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [newMessage, setNewMessage] = useState("")
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatCustomer, setChatCustomer] = useState<CustomerDisplay | null>(null)
  
  // State for real data from Supabase
  const [customers, setCustomers] = useState<CustomerDisplay[]>([])
  const [conversations, setConversations] = useState<ConversationDisplay[]>([])
  const [appointments, setAppointments] = useState<AppointmentDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [appointmentFilter, setAppointmentFilter] = useState("all")
  const [realtimeStatus, setRealtimeStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting')
  const [newMessageAlert, setNewMessageAlert] = useState<string | null>(null)
  const [unreadMessages, setUnreadMessages] = useState<Set<string>>(new Set())
  const [activeCustomerTab, setActiveCustomerTab] = useState("overview")
  
  // Ref for auto-scrolling to latest messages
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch customers from Supabase
  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Transform data to match component expectations
      const transformedCustomers: CustomerDisplay[] = (data || []).map(customer => ({
        id: customer.id,
        name: customer.name || 'Unknown Member',
        phone: customer.phone, // Fixed: use 'phone' instead of 'phone_number'
        email: customer.email || undefined,
        status: customer.status as "active" | "inactive",
        lastInteraction: customer.last_interaction || customer.created_at,
        totalAppointments: customer.total_appointments || 0,
        totalSpent: 0, // We'll calculate this from appointments later
        preferences: customer.preferences ? Object.keys(customer.preferences) : [],
        joinDate: customer.created_at,
        membershipType: customer.membership_type || undefined,
        fitnessGoals: customer.fitness_goals || [],
        chat_handler: customer.chat_handler || 'ai_agent' // Default to AI Agent if not set
      }))
      
      setCustomers(transformedCustomers)
    } catch (err) {
      console.error('Error fetching customers:', err)
      setError('Failed to load customers')
    }
  }

  // Fetch conversations from Supabase
  const fetchConversations = async () => {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .order('processed_at', { ascending: true }) // Changed to ascending for chronological order
      
      if (error) throw error
      
      const transformedConversations: ConversationDisplay[] = (data || []).map(conv => ({
        id: conv.id,
        customerId: conv.customer_id,
        message: conv.content,
        direction: conv.direction as "inbound" | "outbound",
        timestamp: conv.processed_at,
        messageType: conv.message_type as "text" | "audio" | "image",
        status: "delivered", // Default status
        aiResponse: conv.ai_response || undefined // Include AI response if available
      }))
      
      setConversations(transformedConversations)
    } catch (err) {
      console.error('Error fetching conversations:', err)
    }
  }

  // Fetch appointments from Supabase with trainer information
  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          trainers:trainer_id (
            id,
            name,
            specializations
          )
        `)
        .order('scheduled_at', { ascending: false })
      
      if (error) throw error
      
      const transformedAppointments: AppointmentDisplay[] = (data || []).map(apt => ({
        id: apt.id,
        customerId: apt.customer_id,
        service: apt.service_type,
        date: apt.scheduled_at,
        status: apt.status as "scheduled" | "completed" | "cancelled" | "no_show",
        notes: apt.notes || undefined,
        trainerId: apt.trainer_id || undefined,
        trainerName: apt.trainers?.name || undefined,
        googleCalendarId: apt.google_calendar_id || undefined,
        createdAt: apt.created_at
      }))
      
      setAppointments(transformedAppointments)
    } catch (err) {
      console.error('Error fetching appointments:', err)
    }
  }

  // Load all data on component mount and set up real-time subscriptions
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([
        fetchCustomers(),
        fetchConversations(),
        fetchAppointments()
      ])
      setLoading(false)
    }
    
    loadData()

    // Set up real-time subscriptions for live updates
    const conversationsChannel = supabase
      .channel('conversations')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'conversations'
        },
        async (payload) => {
          console.log('Real-time conversation update:', payload)
          
          if (payload.eventType === 'INSERT') {
            // Transform new conversation and add to state
            const newConv = payload.new
            const transformedConv: ConversationDisplay = {
              id: newConv.id,
              customerId: newConv.customer_id,
              message: newConv.content,
              direction: newConv.direction as "inbound" | "outbound",
              timestamp: newConv.processed_at,
              messageType: newConv.message_type as "text" | "audio" | "image",
              status: "delivered",
              aiResponse: newConv.ai_response || undefined
            }
            
            setConversations(prev => [...prev, transformedConv].sort((a, b) => 
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
            ))
            
            // Update customer's last interaction
            setCustomers(prev => prev.map(customer => 
              customer.id === newConv.customer_id 
                ? { ...customer, lastInteraction: newConv.processed_at }
                : customer
            ))
            
            // Show new message alert for inbound messages
            if (newConv.direction === 'inbound') {
              const customer = customers.find(c => c.id === newConv.customer_id)
              setNewMessageAlert(`New message from ${customer?.name || 'Unknown'}`)
              
              // Mark customer as having unread messages
              setUnreadMessages(prev => new Set([...prev, newConv.customer_id]))
              
              // Clear alert after 5 seconds
              setTimeout(() => setNewMessageAlert(null), 5000)
            }
          } else if (payload.eventType === 'UPDATE') {
            // Update existing conversation
            const updatedConv = payload.new
            setConversations(prev => prev.map(conv => 
              conv.id === updatedConv.id 
                ? {
                    ...conv,
                    message: updatedConv.content,
                    aiResponse: updatedConv.ai_response || undefined
                  }
                : conv
            ))
          }
        }
              )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected')
          console.log('🟢 Real-time conversations connected')
        }
      })

    // Set up real-time subscription for appointments
    const appointmentsChannel = supabase
      .channel('appointments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments'
        },
        async (payload) => {
          console.log('Real-time appointment update:', payload)
          
          if (payload.eventType === 'INSERT') {
            // Fetch the new appointment with trainer data
            const { data: newAppointmentData } = await supabase
              .from('appointments')
              .select(`
                *,
                trainers:trainer_id (
                  id,
                  name,
                  specializations
                )
              `)
              .eq('id', payload.new.id)
              .single()

            if (newAppointmentData) {
              const transformedAppointment: AppointmentDisplay = {
                id: newAppointmentData.id,
                customerId: newAppointmentData.customer_id,
                service: newAppointmentData.service_type,
                date: newAppointmentData.scheduled_at,
                status: newAppointmentData.status as "scheduled" | "completed" | "cancelled" | "no_show",
                notes: newAppointmentData.notes || undefined,
                trainerId: newAppointmentData.trainer_id || undefined,
                trainerName: newAppointmentData.trainers?.name || undefined,
                googleCalendarId: newAppointmentData.google_calendar_id || undefined,
                createdAt: newAppointmentData.created_at
              }
              
              setAppointments(prev => [transformedAppointment, ...prev])
              
              // Update customer's total appointments count
              setCustomers(prev => prev.map(customer => 
                customer.id === newAppointmentData.customer_id 
                  ? { ...customer, totalAppointments: customer.totalAppointments + 1 }
                  : customer
              ))
            }
          } else if (payload.eventType === 'UPDATE') {
            // Update existing appointment
            const updatedApt = payload.new
            setAppointments(prev => prev.map(apt => 
              apt.id === updatedApt.id 
                ? {
                    ...apt,
                    status: updatedApt.status as "scheduled" | "completed" | "cancelled" | "no_show",
                    notes: updatedApt.notes || undefined
                  }
                : apt
            ))
          }
        }
      )
      .subscribe()

    // Set up real-time subscription for customers (for profile updates)
    const customersChannel = supabase
      .channel('customers')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'customers'
        },
        (payload) => {
          console.log('Real-time customer update:', payload)
          const updatedCustomer = payload.new
          
          setCustomers(prev => prev.map(customer => 
            customer.id === updatedCustomer.id 
              ? {
                  ...customer,
                  name: updatedCustomer.name || customer.name,
                  email: updatedCustomer.email || customer.email,
                  status: updatedCustomer.status as "active" | "inactive",
                  lastInteraction: updatedCustomer.last_interaction || customer.lastInteraction,
                  membershipType: updatedCustomer.membership_type || customer.membershipType,
                  fitnessGoals: updatedCustomer.fitness_goals || customer.fitnessGoals
                }
              : customer
          ))
        }
      )
      .subscribe()

    // Cleanup subscriptions on component unmount
    return () => {
      supabase.removeChannel(conversationsChannel)
      supabase.removeChannel(appointmentsChannel)
      supabase.removeChannel(customersChannel)
    }
  }, [])



  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === "all" || customer.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getCustomerConversations = (customerId: string) => {
    return conversations
      .filter((conv) => conv.customerId === customerId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) // Sort chronologically
  }

  const markMessagesAsRead = (customerId: string) => {
    setUnreadMessages(prev => {
      const newSet = new Set(prev)
      newSet.delete(customerId)
      return newSet
    })
  }

  // Update chat handler for customer
  const updateChatHandler = async (customerId: string, chatHandler: 'ai_agent' | 'human') => {
    try {
      const { error } = await supabase
        .from('customers')
        .update({ 
          chat_handler: chatHandler,
          updated_at: new Date().toISOString()
        })
        .eq('id', customerId)

      if (error) throw error

      // Update local state
      setCustomers(prev => prev.map(customer => 
        customer.id === customerId 
          ? { ...customer, chat_handler: chatHandler }
          : customer
      ))

      console.log(`Updated chat handler for customer ${customerId} to ${chatHandler}`)
    } catch (error) {
      console.error('Error updating chat handler:', error)
      alert('Failed to update chat handler')
    }
  }

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }

  // Auto-scroll when conversations change, when a customer is selected, or when conversations tab is opened
  useEffect(() => {
    if (selectedCustomer && activeCustomerTab === "conversations") {
      // Small delay to ensure DOM is updated
      setTimeout(scrollToBottom, 100)
    }
  }, [selectedCustomer, conversations, activeCustomerTab])

  const getCustomerAppointments = (customerId: string) => {
    let filtered = appointments.filter((apt) => apt.customerId === customerId)
    
    if (appointmentFilter !== "all") {
      filtered = filtered.filter((apt) => apt.status === appointmentFilter)
    }
    
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedCustomer) return

    console.log('🚨 FULL CUSTOMER OBJECT:', selectedCustomer)
    console.log('🚨 PHONE NUMBER CHECK:', {
      phone: selectedCustomer.phone,
      phoneType: typeof selectedCustomer.phone,
      phoneExists: !!selectedCustomer.phone
    })

    if (!selectedCustomer.phone) {
      alert('This customer does not have a phone number. Please add a phone number first.')
      return
    }

    const messageToSend = newMessage.trim()
    setNewMessage("") // Clear input immediately for better UX

    try {
      // Add to local state immediately for better UX
      const tempConversation: ConversationDisplay = {
        id: `temp-${Date.now()}`,
        customerId: selectedCustomer.id,
        message: messageToSend,
        direction: 'outbound',
        timestamp: new Date().toISOString(),
        messageType: 'text',
        status: 'sending'
      }
      
      setConversations(prev => [tempConversation, ...prev])

      // 1. Store the outbound message in the conversations table
      const { error: dbError } = await supabase.from('conversations').insert({
        customer_id: selectedCustomer.id,
        message_type: 'text',
        content: messageToSend,
        direction: 'outbound',
        processed_at: new Date().toISOString()
      })

      if (dbError) {
        console.error('Database error:', dbError)
        throw new Error('Failed to save message to database')
      }

      // 2. Send WhatsApp message via n8n workflow
      try {
        console.log('🔍 Sending message with customer data:', {
          name: selectedCustomer.name,
          phone: selectedCustomer.phone,
          message: messageToSend
        })
        
        await n8nClient.sendWhatsAppMessage(selectedCustomer.phone, messageToSend)
        console.log(`✅ WhatsApp message sent to ${selectedCustomer.name} (${selectedCustomer.phone}): ${messageToSend}`)
        
        // Update conversation status to confirm delivery
        setConversations(prev => 
          prev.map(conv => 
            conv.id === tempConversation.id 
              ? { ...conv, status: 'delivered' }
              : conv
          )
        )
      } catch (n8nError) {
        console.error('n8n workflow error:', n8nError)
        
        // Update conversation status to show failure
        setConversations(prev => 
          prev.map(conv => 
            conv.id === tempConversation.id 
              ? { ...conv, status: 'failed' }
              : conv
          )
        )
        
        // Still show success for database save, but warn about WhatsApp delivery
        const errorMessage = n8nError instanceof Error ? n8nError.message : 'Unknown error'
        alert(`Message saved but failed to send via WhatsApp: ${errorMessage}`)
      }

    } catch (err) {
      console.error('Error handling message:', err)
      
      // Remove the temporary message from UI if database save failed
      setConversations(prev => 
        prev.filter(conv => conv.id !== `temp-${Date.now()}`)
      )
      
      // Restore the message in the input
      setNewMessage(messageToSend)
      alert('Failed to send message. Please try again.')
    }
  }

  const getStatusBadge = (status: CustomerDisplay["status"]) => {
    return status === "active" ? (
      <Badge className="bg-green-100 text-green-800">Active</Badge>
    ) : (
      <Badge variant="secondary">Inactive</Badge>
    )
  }

  const getAppointmentStatusBadge = (status: AppointmentDisplay["status"]) => {
    const variants = {
      scheduled: "default",
      completed: "secondary",
      cancelled: "destructive",
      no_show: "outline",
    } as const

    return (
      <Badge variant={variants[status]} className="capitalize">
        {status.replace("_", " ")}
      </Badge>
    )
  }

  const getMessageStatusIcon = (status: ConversationDisplay["status"]) => {
    switch (status) {
      case "sending":
        return <Clock className="w-3 h-3 text-gray-400 animate-spin" />
      case "delivered":
        return <Check className="w-3 h-3 text-gray-400" />
      case "read":
        return <CheckCheck className="w-3 h-3 text-blue-500" />
      case "failed":
        return <X className="w-3 h-3 text-red-500" />
      default:
        return null
    }
  }

  // Show loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Customer Management</h2>
            <p className="text-muted-foreground">Loading customer data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Customer Management</h2>
            <p className="text-muted-foreground text-red-600">{error}</p>
          </div>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">
            Unable to load customer data. Please check your Supabase connection.
          </p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Real-time Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            realtimeStatus === 'connected' ? 'bg-green-500' : 
            realtimeStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
          }`} />
          <span className="text-xs text-muted-foreground">
            {realtimeStatus === 'connected' ? 'Real-time updates active' : 
             realtimeStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
          </span>
        </div>
        
        {/* New Message Alert */}
        {newMessageAlert && (
          <div className="bg-blue-100 border border-blue-300 text-blue-800 px-3 py-1 rounded-md text-sm flex items-center gap-2 animate-pulse">
            <MessageSquare className="h-4 w-4" />
            {newMessageAlert}
          </div>
        )}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customer Management</h2>
          <p className="text-muted-foreground">
            Manage customer profiles and interaction history ({customers.length} members)
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search customers by name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Customers</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Customer List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <Card key={customer.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={customer.avatar || "/placeholder.svg"} />
                      <AvatarFallback>
                        {customer.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    {unreadMessages.has(customer.id) && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{customer.name}</CardTitle>
                      {unreadMessages.has(customer.id) && (
                        <Badge variant="destructive" className="text-xs px-1 py-0">New</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{customer.phone}</p>
                  </div>
                </div>
                {getStatusBadge(customer.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Last interaction:</span>
                  <span>{new Date(customer.lastInteraction).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sessions:</span>
                  <span className="font-medium">{customer.totalAppointments}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total spent:</span>
                  <span className="font-medium">${customer.totalSpent}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Avg per session:</span>
                  <span className="text-sm font-medium">
                    ${Math.round(customer.totalSpent / customer.totalAppointments)}
                  </span>
                </div>
                {customer.membershipType && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Membership:</span>
                    <span className="text-sm font-medium">{customer.membershipType}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                  {customer.preferences.slice(0, 2).map((pref, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {pref}
                    </Badge>
                  ))}
                  {customer.preferences.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{customer.preferences.length - 2} more
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2 mt-4">
                  <Dialog 
                  open={isProfileOpen && selectedCustomer?.id === customer.id} 
                  onOpenChange={(open) => {
                    setIsProfileOpen(open)
                    if (!open) {
                      setActiveCustomerTab("overview")
                    }
                  }}
                >
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => {
                          setSelectedCustomer(customer)
                          markMessagesAsRead(customer.id)
                          setActiveCustomerTab("overview")
                        }}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </DialogTrigger>
                                            <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden bg-white shadow-2xl border-0 rounded-lg">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={customer.avatar || "/placeholder.svg"} />
                            <AvatarFallback>
                              {customer.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          {customer.name}
                          {getStatusBadge(customer.status)}
                        </DialogTitle>
                        <DialogDescription>
                          Customer since {new Date(customer.joinDate).toLocaleDateString()}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="overflow-y-auto max-h-[calc(95vh-120px)]">
                        <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveCustomerTab}>
                          <TabsList className="grid w-full grid-cols-4 mb-6">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="conversations">Messages</TabsTrigger>
                            <TabsTrigger value="appointments">Appointments</TabsTrigger>
                            <TabsTrigger value="preferences">Preferences</TabsTrigger>
                          </TabsList>

                        <TabsContent value="overview" className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <Card>
                              <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Contact Information</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Phone className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-sm">{customer.phone}</span>
                                </div>
                                {customer.email && (
                                  <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">{customer.email}</span>
                                  </div>
                                )}
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Statistics</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Total Sessions:</span>
                                  <span className="text-sm font-medium">{customer.totalAppointments}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Total Spent:</span>
                                  <span className="text-sm font-medium">${customer.totalSpent}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Avg per session:</span>
                                  <span className="text-sm font-medium">
                                    ${Math.round(customer.totalSpent / customer.totalAppointments)}
                                  </span>
                                </div>
                                {customer.membershipType && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Membership:</span>
                                    <span className="text-sm font-medium">{customer.membershipType}</span>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                          
                          {/* Chat Handler Toggle */}
                          <Card>
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" />
                                Chat Handler
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  {customer.chat_handler === 'ai_agent' ? (
                                    <Bot className="w-5 h-5 text-blue-500" />
                                  ) : (
                                    <UserCheck className="w-5 h-5 text-green-500" />
                                  )}
                                  <div>
                                    <p className="text-sm font-medium">
                                      {customer.chat_handler === 'ai_agent' ? 'AI Agent' : 'Human Agent'}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {customer.chat_handler === 'ai_agent' 
                                        ? 'Conversations handled by AI Assistant' 
                                        : 'Conversations handled by Human Agent'
                                      }
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateChatHandler(
                                    customer.id, 
                                    customer.chat_handler === 'ai_agent' ? 'human' : 'ai_agent'
                                  )}
                                  className="flex items-center gap-2"
                                >
                                  {customer.chat_handler === 'ai_agent' ? (
                                    <>
                                      <UserCheck className="w-4 h-4" />
                                      Switch to Human
                                    </>
                                  ) : (
                                    <>
                                      <Bot className="w-4 h-4" />
                                      Switch to AI
                                    </>
                                  )}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        <TabsContent value="conversations" className="space-y-4">
                          <div className="space-y-4 max-h-[600px] overflow-y-auto bg-gray-100 rounded-lg p-6 border border-gray-200" id="messages-container">
                            {getCustomerConversations(customer.id).map((conversation) => (
                              <div key={conversation.id} className="space-y-2">
                                {/* User Message */}
                                <div
                                  className={`flex ${conversation.direction === "outbound" ? "justify-end" : "justify-start"}`}
                                >
                                  <div
                                    className={`max-w-2xl px-6 py-4 rounded-lg ${
                                      conversation.direction === "outbound"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-white border shadow-sm"
                                    }`}
                                  >
                                    <p className="text-base leading-relaxed">{conversation.message}</p>
                                    <div className="flex items-center justify-between mt-1">
                                      <p className="text-xs opacity-70">
                                        {new Date(conversation.timestamp).toLocaleTimeString()}
                                      </p>
                                      {conversation.direction === "outbound" && (
                                        <div className="flex items-center gap-1">
                                          {getMessageStatusIcon(conversation.status)}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* AI Response (if available) */}
                                {conversation.aiResponse && (
                                  <div className="flex justify-end">
                                    <div className="max-w-2xl px-6 py-4 bg-blue-500 text-white rounded-lg shadow-sm">
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-2 h-2 bg-white rounded-full"></div>
                                        <span className="text-xs text-blue-100 font-medium">AI Assistant</span>
                                      </div>
                                      <p className="text-base leading-relaxed">{conversation.aiResponse}</p>
                                      <p className="text-xs text-blue-100 opacity-70 mt-2">
                                        {new Date(conversation.timestamp).toLocaleTimeString()}
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                            {/* Scroll target for auto-scroll to bottom */}
                            <div ref={messagesEndRef} />
                          </div>

                          <div className="flex gap-2 pt-4 border-t">
                            <Textarea
                              placeholder="Type your message..."
                              value={newMessage}
                              onChange={(e) => setNewMessage(e.target.value)}
                              className="flex-1"
                              rows={2}
                            />
                            <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                              <Send className="w-4 h-4" />
                            </Button>
                          </div>
                        </TabsContent>

                        <TabsContent value="appointments" className="space-y-4">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Appointments</h3>
                            <div className="flex items-center gap-2">
                              <Select value={appointmentFilter} onValueChange={setAppointmentFilter}>
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Status</SelectItem>
                                  <SelectItem value="scheduled">Scheduled</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                  <SelectItem value="no_show">No Show</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  fetchAppointments()
                                }}
                              >
                                <Clock className="h-4 w-4 mr-2" />
                                Refresh
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-3">
                            {getCustomerAppointments(customer.id).length === 0 ? (
                              <Card>
                                <CardContent className="pt-6 pb-6 text-center">
                                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                                  <p className="text-muted-foreground">No appointments found</p>
                                  <p className="text-sm text-muted-foreground">Appointments will appear here when booked</p>
                                </CardContent>
                              </Card>
                            ) : (
                              getCustomerAppointments(customer.id).map((appointment) => (
                                <Card key={appointment.id} className="border-l-4 border-l-blue-500">
                                  <CardContent className="pt-4">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                          <p className="font-semibold text-lg">{appointment.service}</p>
                                          {getAppointmentStatusBadge(appointment.status)}
                                        </div>
                                        
                                        <div className="space-y-2">
                                          <div className="flex items-center gap-2 text-sm">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-medium">
                                              {new Date(appointment.date).toLocaleDateString('en-US', {
                                                weekday: 'short',
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                              })}
                                            </span>
                                            <span className="text-muted-foreground">at</span>
                                            <span className="font-medium">
                                              {new Date(appointment.date).toLocaleTimeString('en-US', {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                              })}
                                            </span>
                                          </div>
                                          
                                          {appointment.trainerName && (
                                            <div className="flex items-center gap-2 text-sm">
                                              <User className="h-4 w-4 text-muted-foreground" />
                                              <span className="text-muted-foreground">Trainer:</span>
                                              <span className="font-medium">{appointment.trainerName}</span>
                                            </div>
                                          )}
                                          
                                          {appointment.notes && (
                                            <div className="mt-3 p-3 bg-muted/50 rounded-md">
                                              <p className="text-sm">{appointment.notes}</p>
                                            </div>
                                          )}
                                          
                                          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                                            <span>Booked {new Date(appointment.createdAt).toLocaleDateString()}</span>
                                            {appointment.googleCalendarId && (
                                              <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Synced to calendar
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))
                            )}
                          </div>
                        </TabsContent>

                        <TabsContent value="preferences" className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-3">Service Preferences</h4>
                            <div className="flex flex-wrap gap-2">
                              {customer.preferences.map((pref, index) => (
                                <Badge key={index} variant="secondary">
                                  {pref}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          {customer.fitnessGoals && customer.fitnessGoals.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-3">Fitness Goals</h4>
                              <div className="flex flex-wrap gap-2">
                                {customer.fitnessGoals.map((goal, index) => (
                                  <Badge key={index} variant="outline">
                                    {goal}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </TabsContent>
                        </Tabs>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      setChatCustomer(customer)
                      setIsChatOpen(true)
                    }}
                  >
                    <MessageSquare className="w-3 h-3 mr-1" />
                    Message
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {customers.length === 0 ? "No customers yet" : "No customers found"}
            </h3>
            <p className="text-muted-foreground">
              {customers.length === 0 
                ? "Your customer data will appear here once members start using your WhatsApp automation"
                : searchTerm || statusFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "Start by adding your first customer"
              }
            </p>
            {customers.length === 0 && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  💡 <strong>Tip:</strong> Customers are automatically created when they send their first WhatsApp message to your automation system.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* WhatsApp-like Chat Interface */}
      {isChatOpen && chatCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 border-b bg-green-600 text-white rounded-t-lg">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback className="bg-green-700 text-white">
                    {chatCustomer.name.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{chatCustomer.name}</h3>
                  <p className="text-sm text-green-100">{chatCustomer.phone}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsChatOpen(false)
                  setChatCustomer(null)
                  setNewMessage("")
                }}
                className="text-white hover:bg-green-700"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {getCustomerConversations(chatCustomer.id).map((conversation) => (
                <div key={conversation.id} className="space-y-2">
                  {/* User Message */}
                  <div
                    className={`flex ${
                      conversation.direction === "outbound" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2 rounded-lg ${
                        conversation.direction === "outbound"
                          ? "bg-green-500 text-white rounded-br-none"
                          : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                      }`}
                    >
                      <p className="text-sm">{conversation.message}</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs opacity-70">
                          {new Date(conversation.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {conversation.direction === "outbound" && (
                          <div className="flex items-center gap-1 ml-2">
                            {getMessageStatusIcon(conversation.status)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* AI Response (if available) */}
                  {conversation.aiResponse && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] px-4 py-2 bg-blue-50 border border-blue-200 text-gray-800 rounded-lg rounded-bl-none">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-xs text-blue-600 font-medium">AI Assistant</span>
                        </div>
                        <p className="text-sm">{conversation.aiResponse}</p>
                        <p className="text-xs text-blue-500 opacity-70 mt-1">
                          {new Date(conversation.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {getCustomerConversations(chatCustomer.id).length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs">Start a conversation with {chatCustomer.name}</p>
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t bg-white rounded-b-lg">
              <div className="flex gap-2">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 resize-none min-h-[40px] max-h-[100px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      if (newMessage.trim()) {
                        setSelectedCustomer(chatCustomer) // Set for handleSendMessage
                        handleSendMessage()
                      }
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    if (newMessage.trim()) {
                      setSelectedCustomer(chatCustomer) // Set for handleSendMessage
                      handleSendMessage()
                    }
                  }}
                  disabled={!newMessage.trim()}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
