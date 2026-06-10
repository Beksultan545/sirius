export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'

export interface SessionUser {
  id: string
  email: string
  name: string
  role: Role
}

export interface DoctorWithUser {
  id: string
  specialty: string
  experience: number
  rating: number
  bio: string | null
  user: { name: string; email: string }
  schedules?: ScheduleItem[]
  _count?: { appointments: number }
}

export interface ScheduleItem {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
  isActive: boolean
}

export interface AppointmentWithRelations {
  id: string
  date: string
  duration: number
  service: string
  status: AppointmentStatus
  notes: string | null
  diagnosis: string | null
  treatment: string | null
  price: number | null
  patient: { id: string; name: string; email: string; phone: string | null }
  doctor: {
    id: string
    specialty: string
    user: { name: string }
  }
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Ожидание',
  CONFIRMED: 'Подтверждено',
  COMPLETED: 'Завершено',
  CANCELLED: 'Отменено',
}

export const STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING: 'bg-gray-100 text-gray-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

export const DAY_NAMES = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

export function asAppointmentStatus(status: string): AppointmentStatus {
  return status as AppointmentStatus
}
