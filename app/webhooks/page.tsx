import { WebhookTester } from "@/components/webhook-tester"

export default function WebhooksPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <WebhookTester />
      </div>
    </div>
  )
}
