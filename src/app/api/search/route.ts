import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')

    if (!q) {
      return NextResponse.json(
        { error: 'Le paramètre de recherche q est requis' },
        { status: 400 }
      )
    }

    const where: Prisma.ProductWhereInput = {
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
        { category: { contains: q } },
        { categorySlug: { contains: q } },
      ],
    }

    const products = await db.product.findMany({
      where,
      take: 20,
      include: {
        categoryRel: {
          select: { name: true, slug: true },
        },
      },
    })

    return NextResponse.json({ products, query: q })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la recherche' },
      { status: 500 }
    )
  }
}
