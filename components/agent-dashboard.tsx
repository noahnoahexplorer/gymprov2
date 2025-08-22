'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, Clock, MessageSquare, User, Phone, Calendar, Send, RefreshCw, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface AgentHandoff {
  id: string
  customer_id: string | null
  trigger_message: string
  trigger_type: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'claimed' | 'active' | 'completed' | 'cancelled' | 'timeout'
  assigned_agent_id: string | null
  assigned_agent_name: string | null
  assigned_at: string | null
  session_started_at: string | null
  session_ended_at: string | null
  handoff_reason: string | null
  customer_context: any
  response_time_minutes: number | null
  resolution_time_minutes: number | null
  agent_notes: string | null
  created_at: string
  updated_at: string
}

interface HandoffMessage {
  id: string
  handoff_id: string
  message_type: string
  content: string
  direction: 'inbound' | 'outbound'
  sender_type: 'customer' | 'agent' | 'system'
  sender_id: string | null
  sender_name: string | null
  whatsapp_message_id: string | null
  delivery_status: string
  sent_at: string
  delivered_at: string | null
  read_at: string | null
}

interface Conversation {
  id: string
  customer_id: string
  content: string // Changed from message to content
  direction: 'inbound' | 'outbound' // Changed from sender
  processed_at: string // Changed from timestamp
  message_type: 'text' | 'audio' | 'image' | 'file'
  whatsapp_message_id: string | null
  ai_response?: string // AI assistant response
  metadata?: any
}

const AgentDashboard = () => {
  const [handoffs, setHandoffs] = useState<AgentHandoff[]>([])
  const [messages, setMessages] = useState<HandoffMessage[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedHandoff, setSelectedHandoff] = useState<AgentHandoff | null>(null)
  const [loading, setLoading] = useState(true)
  const [realtimeStatus, setRealtimeStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected')
  const [agentName, setAgentName] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [activeTab, setActiveTab] = useState('pending')
  const [sendingMessage, setSendingMessage] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, conversations])

  // Fetch handoffs
  const fetchHandoffs = async () => {
    try {
      const { data, error } = await supabase
        .from('agent_handoffs')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setHandoffs(data || [])
    } catch (error) {
      console.error('Error fetching handoffs:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch messages for selected handoff
  const fetchMessages = async (handoffId: string) => {
    try {
      const { data, error } = await supabase
        .from('handoff_messages')
        .select('*')
        .eq('handoff_id', handoffId)
        .order('sent_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Error fetching messages:', error)
    }
  }

  // Fetch conversations for selected customer
  const fetchConversations = async (customerId: string) => {
    try {
      console.log('Fetching conversations for customer:', customerId)
      console.log('Customer ID type:', typeof customerId)
      
      if (!customerId) {
        console.log('No customer ID provided')
        return
      }

      // First, test if conversations table exists by doing a simple count query
      const { count, error: countError } = await supabase
        .from('conversations')
        .select('*', { count: 'exact', head: true })

      if (countError) {
        console.error('Error accessing conversations table:', countError)
        console.log('Falling back to handoff messages')
        if (selectedHandoff) {
          await fetchMessages(selectedHandoff.id)
        }
        return
      }

      console.log('Conversations table accessible, total count:', count)

      // First, let's see what columns exist in the conversations table
      const { data: sampleData, error: sampleError } = await supabase
        .from('conversations')
        .select('*')
        .limit(1)

      if (sampleData && sampleData.length > 0) {
        console.log('Conversations table columns:', Object.keys(sampleData[0]))
      }

      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('customer_id', customerId)
        .order('processed_at', { ascending: true }) // Use processed_at like in customer-management
      
      console.log('Query: SELECT * FROM conversations WHERE customer_id =', customerId, 'ORDER BY processed_at ASC')

      if (error) {
        console.error('Supabase error details:', error)
        throw error
      }
      
      console.log('Conversations fetched:', data)
      console.log('Conversation directions:', data?.map(c => ({ id: c.id, direction: c.direction, content: c.content.substring(0, 50) + '...' })))
      setConversations(data || [])
    } catch (error) {
      console.error('Error fetching conversations:', error)
      console.error('Full error object:', JSON.stringify(error, null, 2))
      // Set empty conversations on error to show the fallback UI
      setConversations([])
    }
  }

  // Claim handoff
  const claimHandoff = async (handoffId: string) => {
    if (!agentName.trim()) {
      alert('Please enter your agent name first')
      return
    }

    try {
      const { error } = await supabase
        .from('agent_handoffs')
        .update({
          status: 'claimed',
          assigned_agent_name: agentName,
          assigned_at: new Date().toISOString()
        })
        .eq('id', handoffId)

      if (error) throw error
      
      await fetchHandoffs()
    } catch (error) {
      console.error('Error claiming handoff:', error)
    }
  }

  // Start session
  const startSession = async (handoffId: string) => {
    try {
      const { error } = await supabase
        .from('agent_handoffs')
        .update({
          status: 'active',
          session_started_at: new Date().toISOString()
        })
        .eq('id', handoffId)

      if (error) throw error
      
      await fetchHandoffs()
    } catch (error) {
      console.error('Error starting session:', error)
    }
  }

  // Send message
  const sendMessage = async () => {
    if (!selectedHandoff || !newMessage.trim() || !agentName.trim()) return

    setSendingMessage(true)
    try {
      // Get customer phone from context - try multiple possible fields
      const customerPhone = selectedHandoff.customer_context?.phone || 
                           selectedHandoff.customer_context?.whatsapp_id ||
                           selectedHandoff.customer_context?.from ||
                           (typeof selectedHandoff.customer_context === 'string' ? 
                             JSON.parse(selectedHandoff.customer_context)?.phone : null)

      console.log('Customer context:', selectedHandoff.customer_context)
      console.log('Extracted phone:', customerPhone)

      if (!customerPhone) {
        alert('Customer phone number not found. Context: ' + JSON.stringify(selectedHandoff.customer_context))
        return
      }

      // If we have a customer_id, save to conversations table as well
      if (selectedHandoff.customer_id) {
        await supabase
          .from('conversations')
          .insert({
            customer_id: selectedHandoff.customer_id,
            content: newMessage,
            direction: 'outbound',
            message_type: 'text',
            processed_at: new Date().toISOString()
          })
      }

      // Call API to send message via n8n
      const response = await fetch('/api/handoffs/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          handoffId: selectedHandoff.id,
          message: newMessage,
          agentName: agentName,
          customerPhone: customerPhone
        })
      })

      const result = await response.json()

      if (result.success) {
        setNewMessage('')
        // Refresh the appropriate data
        if (selectedHandoff.customer_id) {
          await fetchConversations(selectedHandoff.customer_id)
        } else {
          await fetchMessages(selectedHandoff.id)
        }
      } else {
        alert('Failed to send message: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  // Complete handoff
  const completeHandoff = async (handoffId: string, notes: string = '') => {
    try {
      const { error } = await supabase
        .from('agent_handoffs')
        .update({
          status: 'completed',
          session_ended_at: new Date().toISOString(),
          agent_notes: notes
        })
        .eq('id', handoffId)

      if (error) throw error
      
      await fetchHandoffs()
      setSelectedHandoff(null)
    } catch (error) {
      console.error('Error completing handoff:', error)
    }
  }

  // Set up real-time subscriptions
  useEffect(() => {
    setRealtimeStatus('connecting')
    
    const handoffsChannel = supabase
      .channel('agent_handoffs')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'agent_handoffs'
        },
        async (payload: any) => {
          console.log('Real-time handoff update:', payload)
          await fetchHandoffs()
        }
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected')
          console.log('🟢 Real-time handoffs connected')
        }
      })

    const messagesChannel = supabase
      .channel('handoff_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'handoff_messages'
        },
        async (payload: any) => {
          console.log('Real-time message update:', payload)
          if (selectedHandoff && !selectedHandoff.customer_id) {
            await fetchMessages(selectedHandoff.id)
          }
        }
      )
      .subscribe()

    const conversationsChannel = supabase
      .channel('conversations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations'
        },
        async (payload: any) => {
          console.log('Real-time conversation update:', payload)
          if (selectedHandoff?.customer_id) {
            await fetchConversations(selectedHandoff.customer_id)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(handoffsChannel)
      supabase.removeChannel(messagesChannel)
      supabase.removeChannel(conversationsChannel)
    }
  }, [selectedHandoff])

  // Initial data fetch
  useEffect(() => {
    fetchHandoffs()
  }, [])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-red-100 text-red-800 border-red-200'
      case 'claimed': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'active': return 'bg-green-100 text-green-800 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const filteredHandoffs = handoffs.filter(handoff => {
    switch (activeTab) {
      case 'pending': return handoff.status === 'pending'
      case 'claimed': return handoff.status === 'claimed'
      case 'active': return handoff.status === 'active'
      case 'completed': return handoff.status === 'completed'
      default: return true
    }
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading agent dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Agent Dashboard</h1>
          <p className="text-gray-600">Manage customer handoff requests</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${realtimeStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {realtimeStatus === 'connected' ? 'Live' : 'Disconnected'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Label htmlFor="agent-name">Agent Name:</Label>
            <Input
              id="agent-name"
              placeholder="Enter your name"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              className="w-40"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{handoffs.filter(h => h.status === 'pending').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Claimed</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{handoffs.filter(h => h.status === 'claimed').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{handoffs.filter(h => h.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {handoffs.filter(h => 
                h.status === 'completed' && 
                new Date(h.updated_at).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">Pending ({handoffs.filter(h => h.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="claimed">Claimed ({handoffs.filter(h => h.status === 'claimed').length})</TabsTrigger>
          <TabsTrigger value="active">Active ({handoffs.filter(h => h.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({handoffs.filter(h => h.status === 'completed').length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="grid gap-4">
            {filteredHandoffs.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No {activeTab} handoffs</h3>
                    <p className="text-gray-600">All caught up! 🎉</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filteredHandoffs.map((handoff) => (
                <Card key={handoff.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <CardTitle className="text-lg">
                            Customer Handoff Request
                          </CardTitle>
                          <Badge className={getPriorityColor(handoff.priority)}>
                            {handoff.priority}
                          </Badge>
                          <Badge className={getStatusColor(handoff.status)}>
                            {handoff.status}
                          </Badge>
                        </div>
                        <CardDescription>
                          {handoff.customer_context && typeof handoff.customer_context === 'object' 
                            ? `${handoff.customer_context.name || 'Unknown'} - ${handoff.customer_context.phone || 'No phone'}`
                            : handoff.customer_context || 'No customer context'
                          }
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(handoff.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Trigger Message */}
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-700">Trigger Message:</p>
                        <p className="text-gray-900">"{handoff.trigger_message}"</p>
                      </div>

                      {/* Agent Assignment */}
                      {handoff.assigned_agent_name && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <User className="h-4 w-4" />
                          <span>Assigned to: {handoff.assigned_agent_name}</span>
                          {handoff.assigned_at && (
                            <span>({formatDistanceToNow(new Date(handoff.assigned_at), { addSuffix: true })})</span>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        {handoff.status === 'pending' && (
                          <Button 
                            onClick={() => claimHandoff(handoff.id)}
                            disabled={!agentName.trim()}
                          >
                            Claim Handoff
                          </Button>
                        )}
                        
                        {handoff.status === 'claimed' && handoff.assigned_agent_name === agentName && (
                          <Button 
                            onClick={() => startSession(handoff.id)}
                            variant="outline"
                          >
                            Start Session
                          </Button>
                        )}

                        {(handoff.status === 'active' || handoff.status === 'claimed') && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  setSelectedHandoff(handoff)
                                  console.log('Opening chat for handoff:', handoff)
                                  console.log('Customer ID:', handoff.customer_id)
                                  console.log('Customer ID type:', typeof handoff.customer_id)
                                  console.log('Full handoff object:', JSON.stringify(handoff, null, 2))
                                  
                                  // Fetch conversations if customer_id exists and is valid
                                  if (handoff.customer_id && handoff.customer_id.trim() !== '') {
                                    fetchConversations(handoff.customer_id.trim())
                                  } else {
                                    console.log('No valid customer_id, fetching handoff messages instead')
                                    // Fallback to handoff messages if no customer_id
                                    fetchMessages(handoff.id)
                                  }
                                }}
                              >
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Chat
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
                              <DialogHeader>
                                <DialogTitle>
                                  Chat with {selectedHandoff?.customer_context?.name || 'Customer'}
                                </DialogTitle>
                              </DialogHeader>
                              
                              {/* Messages */}
                              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-100 rounded-lg max-h-[500px] border border-gray-200">
                                {selectedHandoff?.customer_id && conversations.length > 0 ? (
                                  // Show full conversation history - simplified approach like Members page
                                  conversations.flatMap((conv) => {
                                    const messages = []
                                    
                                    // Customer message (always show)
                                    messages.push(
                                      <div key={`${conv.id}-customer`} className="flex justify-start">
                                        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-white border">
                                          <p className="text-sm">{conv.content}</p>
                                          <p className="text-xs mt-1 opacity-70">
                                            Customer • {formatDistanceToNow(new Date(conv.processed_at), { addSuffix: true })}
                                          </p>
                                        </div>
                                      </div>
                                    )
                                    
                                    // AI response (if exists)
                                    if (conv.ai_response) {
                                      messages.push(
                                        <div key={`${conv.id}-ai`} className="flex justify-end">
                                          <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-blue-500 text-white">
                                            <p className="text-sm">{conv.ai_response}</p>
                                            <p className="text-xs mt-1 opacity-70">
                                              AI Assistant • {formatDistanceToNow(new Date(conv.processed_at), { addSuffix: true })}
                                            </p>
                                          </div>
                                        </div>
                                      )
                                    }
                                    
                                    return messages
                                  })
                                ) : selectedHandoff?.customer_id && conversations.length === 0 ? (
                                  // Show message if customer exists but no conversations yet
                                  <div className="text-center text-gray-500 py-8">
                                    <p>No conversation history found for this customer.</p>
                                    <p className="text-sm mt-2">Start the conversation by sending a message below.</p>
                                  </div>
                                ) : (
                                  // Fallback to handoff messages
                                  messages.length > 0 ? messages.map((message) => (
                                    <div
                                      key={message.id}
                                      className={`flex ${message.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
                                    >
                                      <div
                                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                          message.direction === 'outbound'
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-white border'
                                        }`}
                                      >
                                        <p className="text-sm">{message.content}</p>
                                        <p className="text-xs mt-1 opacity-70">
                                          {formatDistanceToNow(new Date(message.sent_at), { addSuffix: true })}
                                        </p>
                                      </div>
                                    </div>
                                  )) : (
                                    <div className="text-center text-gray-500 py-8">
                                      <p>No messages yet.</p>
                                      <p className="text-sm mt-2">Customer ID: {selectedHandoff?.customer_id || 'None'}</p>
                                    </div>
                                  )
                                )}
                                <div ref={messagesEndRef} />
                              </div>

                              {/* Message Input */}
                              <div className="flex space-x-3 p-4 bg-white border-t border-gray-200">
                                <Textarea
                                  placeholder="Type your message..."
                                  value={newMessage}
                                  onChange={(e) => setNewMessage(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault()
                                      sendMessage()
                                    }
                                  }}
                                  className="flex-1 resize-none"
                                  rows={3}
                                />
                                <Button 
                                  onClick={sendMessage}
                                  disabled={!newMessage.trim() || sendingMessage}
                                  className="px-6 py-3 self-end"
                                  size="default"
                                >
                                  {sendingMessage ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Send className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>

                              {/* Complete Handoff */}
                              <div className="flex justify-end space-x-3 p-4 bg-gray-50 border-t border-gray-200">
                                <Button 
                                  variant="outline"
                                  onClick={() => completeHandoff(selectedHandoff?.id || '', 'Resolved via chat')}
                                  className="px-6"
                                >
                                  Mark as Completed
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchHandoffs()}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AgentDashboard 