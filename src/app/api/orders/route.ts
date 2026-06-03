import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    const where = userId ? { userId } : {}

    const orders = await db.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        user: {
          select: { id: true, name: true, phone: true },
        },
      },
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Get orders error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commandes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, userName, userPhone, quartier, ville, adresse, items } = body

    if (!userName || !userPhone || !quartier || !ville || !adresse || !items || !items.length) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis : nom, téléphone, quartier, ville, adresse et articles' },
        { status: 400 }
      )
    }

    // Validate each item
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity < 1) {
        return NextResponse.json(
          { error: 'Chaque article doit avoir un productId et une quantité valide' },
          { status: 400 }
        )
      }
    }

    // Fetch all products
    const productIds = items.map((item: { productId: string }) => item.productId)
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: 'Un ou plusieurs produits n\'existent pas' },
        { status: 400 }
      )
    }

    // Create a map for quick lookup
    const productMap = new Map(products.map((p) => [p.id, p]))

    // Calculate total and build order items
    let total = 0
    const orderItemsData = items.map((item: { productId: string; quantity: number }) => {
      const product = productMap.get(item.productId)!
      const itemTotal = product.price * item.quantity
      total += itemTotal

      return {
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images.split(',')[0] || '',
      }
    })

    const order = await db.order.create({
      data: {
        userId: userId || null,
        userName,
        userPhone,
        quartier,
        ville,
        adresse,
        total,
        status: 'en_attente',
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    })

    return NextResponse.json(
      { message: 'Commande créée avec succès', order },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la commande' },
      { status: 500 }
    )
  }
}
