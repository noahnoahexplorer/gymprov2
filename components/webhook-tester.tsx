"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Send, TestTube, CheckCircle, XCircle, Clock, Zap } from "lucide-react"

interface TestResult {
  success: boolean
  message: string
  data?: any
  error?: string
  timestamp: string
}

export function WebhookTester() {
  const [activeTab, setActiveTab] = useState("trigger")
  const [isLoading, setIsLoading] = useState(false)
  const [testResults, setTestResults] = useState<TestResult[]>([])

  // Trigger workflow form state
  const [workflowId, setWorkflowId] = useState("")
  const [triggerData, setTriggerData] = useState("")

  // WhatsApp message form state
  const [whatsappPhone, setWhatsappPhone] = useState("")
  const [whatsappMessage, setWhatsappMessage] = useState("")

  // Appointment form state
  const [appointmentData, setAppointmentData] = useState({
    customerId: "",
    customerPhone: "",
    service: "",
    date: "",
    time: "",
    notes: "",
  })

  const addTestResult = (result: TestResult) => {
    setTestResults((prev) => [result, ...prev.slice(0, 9)]) // Keep last 10 results
  }

  const handleTriggerWorkflow = async () => {
    setIsLoading(true)
    try {
      let parsedData = {}
      if (triggerData.trim()) {
        parsedData = JSON.parse(triggerData)
      }

      const response = await fetch("/api/n8n/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workflowId,
          data: parsedData,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        addTestResult({
          success: true,
          message: `Workflow ${workflowId} triggered successfully`,
          data: result,
          timestamp: new Date().toISOString(),
        })
      } else {
        addTestResult({
          success: false,
          message: `Failed to trigger workflow ${workflowId}`,
          error: result.error,
          timestamp: new Date().toISOString(),
        })
      }
    } catch (error) {
      addTestResult({
        success: false,
        message: `Error triggering workflow`,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendWhatsAppMessage = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/n8n/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workflowId: "whatsapp-send-message",
          data: {
            phone: whatsappPhone,
            message: whatsappMessage,
            timestamp: new Date().toISOString(),
          },
        }),
      })

      const result = await response.json()

      if (response.ok) {
        addTestResult({
          success: true,
          message: `WhatsApp message sent to ${whatsappPhone}`,
          data: result,
          timestamp: new Date().toISOString(),
        })
      } else {
        addTestResult({
          success: false,
          message: `Failed to send WhatsApp message`,
          error: result.error,
          timestamp: new Date().toISOString(),
        })
      }
    } catch (error) {
      addTestResult({
        success: false,
        message: `Error sending WhatsApp message`,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleScheduleAppointment = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/n8n/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workflowId: "schedule-appointment",
          data: {
            ...appointmentData,
            timestamp: new Date().toISOString(),
          },
        }),
      })

      const result = await response.json()

      if (response.ok) {
        addTestResult({
          success: true,
          message: `Appointment scheduled for ${appointmentData.customerPhone}`,
          data: result,
          timestamp: new Date().toISOString(),
        })
      } else {
        addTestResult({
          success: false,
          message: `Failed to schedule appointment`,
          error: result.error,
          timestamp: new Date().toISOString(),
        })
      }
    } catch (error) {
      addTestResult({
        success: false,
        message: `Error scheduling appointment`,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">n8n Integration Tester</h2>
        <p className="text-muted-foreground">Test your n8n webhook integrations and workflow triggers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trigger">Trigger Workflow</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp Message</TabsTrigger>
              <TabsTrigger value="appointment">Schedule Appointment</TabsTrigger>
            </TabsList>

            <TabsContent value="trigger" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Trigger n8n Workflow
                  </CardTitle>
                  <CardDescription>Manually trigger any n8n workflow with custom data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="workflow-id">Workflow ID</Label>
                    <Input
                      id="workflow-id"
                      value={workflowId}
                      onChange={(e) => setWorkflowId(e.target.value)}
                      placeholder="e.g., process-whatsapp-message"
                    />
                  </div>
                  <div>
                    <Label htmlFor="trigger-data">Data (JSON)</Label>
                    <Textarea
                      id="trigger-data"
                      value={triggerData}
                      onChange={(e) => setTriggerData(e.target.value)}
                      placeholder='{"phone": "+1234567890", "message": "Hello"}'
                      rows={6}
                    />
                  </div>
                  <Button onClick={handleTriggerWorkflow} disabled={isLoading || !workflowId} className="w-full">
                    <Send className="w-4 h-4 mr-2" />
                    {isLoading ? "Triggering..." : "Trigger Workflow"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="whatsapp" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="w-5 h-5" />
                    Send WhatsApp Message
                  </CardTitle>
                  <CardDescription>Send a test message through the WhatsApp workflow</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="whatsapp-phone">Phone Number</Label>
                    <Input
                      id="whatsapp-phone"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div>
                    <Label htmlFor="whatsapp-message">Message</Label>
                    <Textarea
                      id="whatsapp-message"
                      value={whatsappMessage}
                      onChange={(e) => setWhatsappMessage(e.target.value)}
                      placeholder="Enter your test message here..."
                      rows={4}
                    />
                  </div>
                  <Button
                    onClick={handleSendWhatsAppMessage}
                    disabled={isLoading || !whatsappPhone || !whatsappMessage}
                    className="w-full"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {isLoading ? "Sending..." : "Send Message"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appointment" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="w-5 h-5" />
                    Schedule Test Appointment
                  </CardTitle>
                  <CardDescription>Test the appointment scheduling workflow</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customer-phone">Customer Phone</Label>
                      <Input
                        id="customer-phone"
                        value={appointmentData.customerPhone}
                        onChange={(e) => setAppointmentData({ ...appointmentData, customerPhone: e.target.value })}
                        placeholder="+1234567890"
                      />
                    </div>
                    <div>
                      <Label htmlFor="service">Service</Label>
                      <Select
                        value={appointmentData.service}
                        onValueChange={(value) => setAppointmentData({ ...appointmentData, service: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select service" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Hair Cut">Hair Cut</SelectItem>
                          <SelectItem value="Hair Color">Hair Color</SelectItem>
                          <SelectItem value="Hair Cut & Color">Hair Cut & Color</SelectItem>
                          <SelectItem value="Styling">Styling</SelectItem>
                          <SelectItem value="Treatment">Treatment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="appointment-date">Date</Label>
                      <Input
                        id="appointment-date"
                        type="date"
                        value={appointmentData.date}
                        onChange={(e) => setAppointmentData({ ...appointmentData, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="appointment-time">Time</Label>
                      <Input
                        id="appointment-time"
                        type="time"
                        value={appointmentData.time}
                        onChange={(e) => setAppointmentData({ ...appointmentData, time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="appointment-notes">Notes</Label>
                    <Textarea
                      id="appointment-notes"
                      value={appointmentData.notes}
                      onChange={(e) => setAppointmentData({ ...appointmentData, notes: e.target.value })}
                      placeholder="Any special notes or requests..."
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={handleScheduleAppointment}
                    disabled={isLoading || !appointmentData.customerPhone || !appointmentData.service}
                    className="w-full"
                  >
                    <TestTube className="w-4 h-4 mr-2" />
                    {isLoading ? "Scheduling..." : "Schedule Appointment"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Test Results
              </CardTitle>
              <CardDescription>Recent webhook test results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {testResults.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No test results yet. Run a test to see results here.
                  </p>
                ) : (
                  testResults.map((result, index) => (
                    <div key={index} className="border border-border rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        {result.success ? (
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{result.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(result.timestamp).toLocaleTimeString()}
                          </p>
                          {result.error && (
                            <Alert className="mt-2">
                              <AlertDescription className="text-xs">{result.error}</AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
