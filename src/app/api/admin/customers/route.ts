import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const customers = await db.user.findMany({
      where: { role: 'client' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        quartier: true,
        ville: true,
        adresse: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            total: true,
            status: true,
            createdAt: true,
          },
        },
      },
    })

    const customersWithStats = customers.map((customer) => {
      const totalOrders = customer.orders.length
      const totalSpent = customer.orders.reduce((sum, order) => sum + order.total, 0)

      return {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        quartier: customer.quartier,
        ville: customer.ville,
        adresse: customer.adresse,
        createdAt: customer.createdAt,
        totalOrders,
        totalSpent,
      }
    })

    return NextResponse.json({ customers: customersWithStats })
  } catch (error) {
    console.error('Get customers error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des clients' },
      { status: 500 }
    )
  }
}
