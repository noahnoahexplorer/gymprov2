import { AnalyticsDashboard } from "@/components/analytics-dashboard"

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">
            Business Intelligence
          </h1>
          <p className="text-slate-600 mt-2">Advanced analytics and performance insights for your salon</p>
        </div>
        <AnalyticsDashboard />
      </div>
    </div>
  )
}
