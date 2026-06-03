import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Total orders
    const totalOrders = await db.order.count()

    // Total customers (users with role client)
    const totalCustomers = await db.user.count({
      where: { role: 'client' },
    })

    // Total revenue (sum of all order totals)
    const revenueResult = await db.order.aggregate({
      _sum: { total: true },
    })
    const totalRevenue = revenueResult._sum.total || 0

    // Products count
    const productsCount = await db.product.count()

    // Recent orders (last 5)
    const recentOrders = await db.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
      },
    })

    // Top selling products (by order items count)
    const topSellingProducts = await db.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    })

    // Fetch product details for top selling
    const topProductIds = topSellingProducts.map((item) => item.productId)
    const topProducts = await db.product.findMany({
      where: { id: { in: topProductIds } },
    })

    const topSellingWithDetails = topSellingProducts.map((item) => {
      const product = topProducts.find((p) => p.id === item.productId)
      return {
        productId: item.productId,
        name: product?.name || 'Produit inconnu',
        image: product?.images?.split(',')[0] || '',
        totalQuantity: item._sum.quantity || 0,
        price: product?.price || 0,
      }
    })

    return NextResponse.json({
      stats: {
        totalOrders,
        totalCustomers,
        totalRevenue,
        productsCount,
      },
      recentOrders,
      topSellingProducts: topSellingWithDetails,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
