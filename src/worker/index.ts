import { Worker } from 'bullmq'
import { generateReport } from './jobs/generate-report'
import { processEmailJob } from './jobs/send-emails'
import type { ReportJobData, EmailJobData } from '@/lib/queue'

const connection = {
  host: new URL(process.env.REDIS_URL || 'redis://localhost:6379').hostname,
  port: parseInt(new URL(process.env.REDIS_URL || 'redis://localhost:6379').port || '6379'),
}

console.log('[Worker] Starting BullMQ workers...')
console.log('[Worker] Redis:', process.env.REDIS_URL || 'redis://localhost:6379')

const reportsWorker = new Worker<ReportJobData>(
  'reports',
  async (job) => {
    console.log(`[Reports] Processing job ${job.id}: ${job.data.type}`)
    const filename = await generateReport(job.data)
    console.log(`[Reports] Generated: ${filename}`)
    return { filename, generatedAt: new Date().toISOString() }
  },
  { connection, concurrency: 2 }
)

const emailsWorker = new Worker<EmailJobData>(
  'emails',
  async (job) => {
    console.log(`[Emails] Processing job ${job.id}: ${job.data.type}`)
    const result = await processEmailJob(job.data)
    console.log(`[Emails] Sent: ${result.sent}, Failed: ${result.failed}`)
    return result
  },
  { connection, concurrency: 3 }
)

reportsWorker.on('completed', (job) => {
  console.log(`[Reports] Job ${job.id} completed`)
})

reportsWorker.on('failed', (job, err) => {
  console.error(`[Reports] Job ${job?.id} failed:`, err.message)
})

emailsWorker.on('completed', (job) => {
  console.log(`[Emails] Job ${job.id} completed`)
})

emailsWorker.on('failed', (job, err) => {
  console.error(`[Emails] Job ${job?.id} failed:`, err.message)
})

process.on('SIGTERM', async () => {
  await reportsWorker.close()
  await emailsWorker.close()
  process.exit(0)
})

console.log('[Worker] Ready — listening for jobs')
