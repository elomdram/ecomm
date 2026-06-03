import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, price, oldPrice, images, specs, stock, isPopular, isNew, isPromo, rating, category, categorySlug } = body

    if (!name || !description || !price || !images || !category || !categorySlug) {
      return NextResponse.json(
        { error: 'Les champs nom, description, prix, images, catégorie et slug de catégorie sont requis' },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        name,
        description,
        price: parseInt(price),
        oldPrice: oldPrice ? parseInt(oldPrice) : null,
        images,
        specs: specs || '',
        stock: stock ? parseInt(stock) : 10,
        isPopular: isPopular || false,
        isNew: isNew || false,
        isPromo: isPromo || false,
        rating: rating ? parseFloat(rating) : 4.5,
        category,
        categorySlug,
      },
    })

    return NextResponse.json(
      { message: 'Produit créé avec succès', product },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du produit' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, description, price, oldPrice, images, specs, stock, isPopular, isNew, isPromo, rating, category, categorySlug } = body

    if (!id) {
      return NextResponse.json(
        { error: 'L\'identifiant du produit est requis' },
        { status: 400 }
      )
    }

    const existingProduct = await db.product.findUnique({ where: { id } })
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Produit non trouvé' },
        { status: 404 }
      )
    }

    const updatedProduct = await db.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: parseInt(price) }),
        ...(oldPrice !== undefined && { oldPrice: oldPrice ? parseInt(oldPrice) : null }),
        ...(images !== undefined && { images }),
        ...(specs !== undefined && { specs }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
        ...(isPopular !== undefined && { isPopular }),
        ...(isNew !== undefined && { isNew }),
        ...(isPromo !== undefined && { isPromo }),
        ...(rating !== undefined && { rating: parseFloat(rating) }),
        ...(category !== undefined && { category }),
        ...(categorySlug !== undefined && { categorySlug }),
      },
    })

    return NextResponse.json({
      message: 'Produit mis à jour',
      product: updatedProduct,
    })
  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du produit' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'L\'identifiant du produit est requis' },
        { status: 400 }
      )
    }

    const existingProduct = await db.product.findUnique({ where: { id } })
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Produit non trouvé' },
        { status: 404 }
      )
    }

    await db.product.delete({ where: { id } })

    return NextResponse.json({ message: 'Produit supprimé avec succès' })
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du produit' },
      { status: 500 }
    )
  }
}
