import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const TRIGGERS = [
  `CREATE TRIGGER IF NOT EXISTS appointment_insert_audit
AFTER INSERT ON Appointment
BEGIN
  INSERT INTO AuditLog (id, tableName, action, recordId, details, createdAt)
  VALUES (
    lower(hex(randomblob(16))),
    'Appointment',
    'INSERT',
    NEW.id,
    'patientId=' || NEW.patientId || ', doctorId=' || NEW.doctorId || ', status=' || NEW.status,
    datetime('now')
  );
END`,
  `CREATE TRIGGER IF NOT EXISTS appointment_status_audit
AFTER UPDATE OF status ON Appointment
WHEN OLD.status != NEW.status
BEGIN
  INSERT INTO AuditLog (id, tableName, action, recordId, details, createdAt)
  VALUES (
    lower(hex(randomblob(16))),
    'Appointment',
    'STATUS_CHANGE',
    NEW.id,
    'from=' || OLD.status || ', to=' || NEW.status,
    datetime('now')
  );
END`,
]

async function main() {
  for (const trigger of TRIGGERS) {
    try {
      await prisma.$executeRawUnsafe(trigger)
      console.log('✓ Trigger applied')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      if (!msg.includes('already exists')) {
        console.warn('Trigger warning:', msg)
      }
    }
  }
  console.log('Triggers setup complete')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
