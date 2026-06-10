import fs from 'fs'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import type { EmailJobData } from '@/lib/queue'

const REPORTS_DIR = process.env.REPORTS_DIR || './reports'
const EMAIL_LOG = path.join(REPORTS_DIR, 'emails.log')

interface EmailMessage {
  to: string
  subject: string
  body: string
  sentAt: string
}

async function sendEmail(to: string, subject: string, body: string): Promise<void> {
  const smtpHost = process.env.SMTP_HOST

  if (smtpHost) {
    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
    await transporter.sendMail({
      from: process.env.SMTP_USER || 'noreply@dental.kz',
      to,
      subject,
      text: body,
    })
  } else {
    const entry: EmailMessage = { to, subject, body, sentAt: new Date().toISOString() }
    if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true })
    fs.appendFileSync(EMAIL_LOG, JSON.stringify(entry) + '\n')
    await new Promise((r) => setTimeout(r, 100))
  }
}

export async function processEmailJob(data: EmailJobData): Promise<{ sent: number; failed: number }> {
  let sent = 0
  let failed = 0

  if (data.type === 'appointment_reminder' && data.appointmentIds?.length) {
    const appointments = await prisma.appointment.findMany({
      where: { id: { in: data.appointmentIds } },
      include: {
        patient: { select: { name: true, email: true } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    })

    for (const apt of appointments) {
      try {
        const dateStr = format(new Date(apt.date), "d MMMM yyyy 'сағат' HH:mm", { locale: ru })
        await sendEmail(
          apt.patient.email,
          'DentalCare — Жазылу растауы',
          `Құрметті ${apt.patient.name}!\n\nСіздің жазылуыңыз расталды.\nДәрігер: ${apt.doctor.user.name}\nКүн: ${dateStr}\nҚызмет: ${apt.service}\n\nDentalCare клиникасы`
        )
        sent++
      } catch {
        failed++
      }
    }
  }

  if (data.type === 'bulk_notification') {
    const patients = await prisma.user.findMany({
      where: { role: 'PATIENT' },
      select: { email: true, name: true },
    })

    const subject = data.subject || 'DentalCare — Хабарландыру'
    const message = data.message || 'Клиникамызда жаңа акциялар! Запишитесь на приём онлайн.'

    for (const patient of patients) {
      try {
        await sendEmail(patient.email, subject, `Құрметті ${patient.name}!\n\n${message}`)
        sent++
      } catch {
        failed++
      }
    }
  }

  return { sent, failed }
}
