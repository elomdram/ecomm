import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')

    if (!q || q.trim().length === 0) {
      return NextResponse.json([])
    }

    const products = await db.product.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
          { category: { contains: q } },
        ],
      },
      take: 10,
    })

    return NextResponse.json(products)
  } catch {
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
