import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const faqs = await db.fAQ.findMany({
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(faqs)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch FAQs' }, { status: 500 })
  }
}
