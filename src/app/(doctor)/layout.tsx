import { DoctorSidebar } from '@/components/shared/DoctorSidebar'
import { DoctorMobileNav } from '@/components/shared/DoctorMobileNav'

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <DoctorMobileNav />
      <div className="flex">
        <DoctorSidebar />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  )
}
