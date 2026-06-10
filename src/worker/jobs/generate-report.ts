import PDFDocument from 'pdfkit'
import ExcelJS from 'exceljs'
import fs from 'fs'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import type { ReportJobData } from '@/lib/queue'

const REPORTS_DIR = process.env.REPORTS_DIR || './reports'

function ensureReportsDir() {
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true })
  }
}

export async function generateReport(data: ReportJobData): Promise<string> {
  ensureReportsDir()

  const dateFrom = data.dateFrom ? new Date(data.dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const dateTo = data.dateTo ? new Date(data.dateTo) : new Date()

  const appointments = await prisma.appointment.findMany({
    where: { date: { gte: dateFrom, lte: dateTo } },
    include: {
      patient: { select: { name: true, email: true } },
      doctor: { include: { user: { select: { name: true } } } },
    },
    orderBy: { date: 'asc' },
  })

  const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss')
  const filename = `report_${data.type}_${timestamp}.${data.type === 'pdf' ? 'pdf' : 'xlsx'}`
  const filepath = path.join(REPORTS_DIR, filename)

  if (data.type === 'pdf') {
    await generatePdf(filepath, appointments, dateFrom, dateTo)
  } else {
    await generateExcel(filepath, appointments, dateFrom, dateTo)
  }

  return filename
}

type AppointmentRow = {
  patient: { name: string; email: string }
  doctor: { user: { name: string } }
  date: Date
  service: string
  status: string
  price: number | null
}

async function generatePdf(
  filepath: string,
  appointments: AppointmentRow[],
  dateFrom: Date,
  dateTo: Date
) {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 })
    const stream = fs.createWriteStream(filepath)
    doc.pipe(stream)

    doc.fontSize(18).text('DentalCare — Есеп', { align: 'center' })
    doc.moveDown()
    doc.fontSize(10).text(
      `Кезең: ${format(dateFrom, 'd MMM yyyy', { locale: ru })} — ${format(dateTo, 'd MMM yyyy', { locale: ru })}`
    )
    doc.text(`Жалпы жазбалар: ${appointments.length}`)
    doc.moveDown()

    appointments.forEach((apt, i) => {
      doc.fontSize(9).text(
        `${i + 1}. ${apt.patient.name} | ${apt.doctor.user.name} | ${format(new Date(apt.date), 'd.MM.yyyy HH:mm')} | ${apt.service} | ${apt.status}`
      )
    })

    doc.end()
    stream.on('finish', resolve)
    stream.on('error', reject)
  })
}

async function generateExcel(
  filepath: string,
  appointments: AppointmentRow[],
  dateFrom: Date,
  dateTo: Date
) {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Жазбалар')

  sheet.columns = [
    { header: '№', key: 'num', width: 5 },
    { header: 'Пациент', key: 'patient', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Дәрігер', key: 'doctor', width: 25 },
    { header: 'Күн', key: 'date', width: 18 },
    { header: 'Қызмет', key: 'service', width: 25 },
    { header: 'Статус', key: 'status', width: 15 },
    { header: 'Баға', key: 'price', width: 10 },
  ]

  sheet.getRow(1).font = { bold: true }

  appointments.forEach((apt, i) => {
    sheet.addRow({
      num: i + 1,
      patient: apt.patient.name,
      email: apt.patient.email,
      doctor: apt.doctor.user.name,
      date: format(new Date(apt.date), 'dd.MM.yyyy HH:mm'),
      service: apt.service,
      status: apt.status,
      price: apt.price ?? '-',
    })
  })

  const meta = workbook.addWorksheet('Ақпарат')
  meta.addRow(['Есеп күні', format(new Date(), 'dd.MM.yyyy HH:mm')])
  meta.addRow(['Кезең', `${format(dateFrom, 'dd.MM.yyyy')} - ${format(dateTo, 'dd.MM.yyyy')}`])
  meta.addRow(['Жалпы', appointments.length])

  await workbook.xlsx.writeFile(filepath)
}
