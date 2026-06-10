CREATE TRIGGER IF NOT EXISTS appointment_insert_audit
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
END;

CREATE TRIGGER IF NOT EXISTS appointment_status_audit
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
END;
