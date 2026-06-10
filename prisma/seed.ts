import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@dental.kz' },
    update: {},
    create: {
      email: 'admin@dental.kz',
      password: await bcrypt.hash('admin123', 10),
      name: 'Администратор',
      role: 'ADMIN',
    },
  })

  const doctorUsers = [
    { name: 'Айгерим Сейткалиева', email: 'aigerim.seitkalieva@dental.kz', specialty: 'Терапевт', experience: 8, bio: 'Специалист по лечению кариеса и эндодонтии' },
    { name: 'Данияр Ахметов', email: 'daniyar.akhmetov@dental.kz', specialty: 'Хирург', experience: 12, bio: 'Имплантология и удаление зубов' },
    { name: 'Мадина Нурланова', email: 'madina.nurlanova@dental.kz', specialty: 'Ортодонт', experience: 6, bio: 'Брекеты, элайнеры, исправление прикуса' },
    { name: 'Бауыржан Есенов', email: 'bauyrzhan.esenov@dental.kz', specialty: 'Детский стоматолог', experience: 10, bio: 'Мягкий подход к лечению детей' },
  ]

  for (const d of doctorUsers) {
    const existing = await prisma.user.findUnique({ where: { email: d.email } })
    if (!existing) {
      await prisma.user.create({
        data: {
          email: d.email,
          password: await bcrypt.hash('doctor123', 10),
          name: d.name,
          role: 'DOCTOR',
          doctor: {
            create: {
              specialty: d.specialty,
              experience: d.experience,
              bio: d.bio,
              rating: 4.5 + Math.random() * 0.5,
              schedules: {
                create: [1, 2, 3, 4, 5].map((day) => ({
                  dayOfWeek: day,
                  startTime: '09:00',
                  endTime: '18:00',
                })),
              },
            },
          },
        },
      })
    }
  }

  await prisma.user.upsert({
    where: { email: 'patient@test.kz' },
    update: {},
    create: {
      email: 'patient@test.kz',
      password: await bcrypt.hash('patient123', 10),
      name: 'Тест Пациент',
      phone: '+7 777 123 4567',
      role: 'PATIENT',
    },
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
