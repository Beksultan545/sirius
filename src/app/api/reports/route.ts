import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import fs from 'fs'
import path from 'path'

const REPORTS_DIR = process.env.REPORTS_DIR || './reports'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!fs.existsSync(REPORTS_DIR)) {
    return NextResponse.json({ files: [] })
  }

  const files = fs
    .readdirSync(REPORTS_DIR)
    .filter((f) => f.endsWith('.pdf') || f.endsWith('.xlsx'))
    .map((f) => {
      const stat = fs.statSync(path.join(REPORTS_DIR, f))
      return { name: f, size: stat.size, createdAt: stat.birthtime }
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return NextResponse.json({ files })
}
