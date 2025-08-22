import { WorkflowMonitor } from "@/components/workflow-monitor"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <WorkflowMonitor />
      </div>
    </div>
  )
}
