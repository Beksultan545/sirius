import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { syncDoctorsFromOdoo } from '@/lib/integrations/odoo'
import { ExternalApiError } from '@/lib/integrations/http-client'

export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await syncDoctorsFromOdoo()
    return NextResponse.json({
      success: true,
      ...result,
      message: `Синхрондау аяқталды: ${result.synced} дәрігер`,
    })
  } catch (error) {
    if (error instanceof ExternalApiError) {
      const status = error.code === 'TIMEOUT' ? 504 : error.statusCode || 502
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          code: error.code,
        },
        { status }
      )
    }
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Sync failed' },
      { status: 500 }
    )
  }
}
