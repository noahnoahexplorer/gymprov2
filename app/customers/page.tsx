import { CustomerManagement } from "@/components/customer-management"

export default function CustomersPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <CustomerManagement />
      </div>
    </div>
  )
}
