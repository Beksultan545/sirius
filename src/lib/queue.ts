import { Queue } from 'bullmq'
import { redis } from './redis'

const connection = {
  host: new URL(process.env.REDIS_URL || 'redis://localhost:6379').hostname,
  port: parseInt(new URL(process.env.REDIS_URL || 'redis://localhost:6379').port || '6379'),
}

export const reportsQueue = new Queue('reports', { connection })
export const emailsQueue = new Queue('emails', { connection })

export interface ReportJobData {
  type: 'pdf' | 'excel'
  adminId: string
  dateFrom?: string
  dateTo?: string
}

export interface EmailJobData {
  type: 'appointment_reminder' | 'bulk_notification'
  appointmentIds?: string[]
  subject?: string
  message?: string
}

export async function addReportJob(data: ReportJobData) {
  return reportsQueue.add('generate-report', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 50,
    removeOnFail: 20,
  })
}

export async function addEmailJob(data: EmailJobData) {
  return emailsQueue.add('send-emails', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 50,
    removeOnFail: 20,
  })
}
