import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Seed Categories
  const categories = [
    { id: 'cat1', name: 'Électronique', slug: 'electronique', image: '/images/categories/electronics.png', icon: 'Smartphone', order: 1 },
    { id: 'cat2', name: 'Mode & Vêtements', slug: 'mode', image: '/images/categories/fashion.png', icon: 'Shirt', order: 2 },
    { id: 'cat3', name: 'Beauté & Santé', slug: 'beaute', image: '/images/categories/beauty.png', icon: 'Sparkles', order: 3 },
    { id: 'cat4', name: 'Maison & Bureau', slug: 'maison', image: '/images/categories/home.png', icon: 'Home', order: 4 },
    { id: 'cat5', name: 'Alimentation', slug: 'alimentation', image: '/images/categories/beauty.png', icon: 'UtensilsCrossed', order: 5 },
    { id: 'cat6', name: 'Sport & Loisirs', slug: 'sport', image: '/images/categories/electronics.png', icon: 'Dumbbell', order: 6 },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: cat,
      create: cat,
    })
  }

  // Seed Products
  const products = [
    // Popular products
    { id: 'p1', name: 'Samsung Galaxy A15', description: 'Smartphone Samsung Galaxy A15, écran 6.5", 128GB, double SIM, batterie longue durée', price: 89000, image: '/images/products/phone.png', category: 'Électronique', categorySlug: 'electronique', isPopular: true, isNew: false, isPromo: false, rating: 4.5, reviewCount: 128, inStock: true },
    { id: 'p2', name: 'Nike Air Max 90', description: 'Chaussures Nike Air Max 90, confort ultime, semelle en air, design classique', price: 45000, image: '/images/products/shoes.png', category: 'Mode & Vêtements', categorySlug: 'mode', isPopular: true, isNew: false, isPromo: false, rating: 4.8, reviewCount: 95, inStock: true },
    { id: 'p3', name: 'MacBook Air M2', description: 'Apple MacBook Air M2, puce M2, 8GB RAM, 256GB SSD, écran Retina 13.6"', price: 650000, image: '/images/products/laptop.png', category: 'Électronique', categorySlug: 'electronique', isPopular: true, isNew: false, isPromo: false, rating: 4.9, reviewCount: 67, inStock: true },
    { id: 'p4', name: 'Robe Africaine Wax', description: 'Magnifique robe en tissu wax, design traditionnel moderne, taille S-XL', price: 25000, image: '/images/products/robe.png', category: 'Mode & Vêtements', categorySlug: 'mode', isPopular: true, isNew: false, isPromo: false, rating: 4.7, reviewCount: 156, inStock: true },

    // New arrivals
    { id: 'p5', name: 'iPhone 15 Pro', description: 'Apple iPhone 15 Pro, puce A17 Pro, 128GB, caméra 48MP, écran Super Retina XDR', price: 750000, image: '/images/products/iphone.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: true, isPromo: false, rating: 4.9, reviewCount: 23, inStock: true },
    { id: 'p6', name: 'Casque Bluetooth Pro', description: 'Casque audio sans fil, réduction de bruit active, autonomie 40h, son Hi-Fi', price: 35000, image: '/images/products/headphones.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: true, isPromo: false, rating: 4.6, reviewCount: 45, inStock: true },
    { id: 'p7', name: 'Ensemble Wax Moderne', description: 'Ensemble complet en tissu wax, coupe moderne, disponible en plusieurs coloris', price: 30000, image: '/images/products/wax.png', category: 'Mode & Vêtements', categorySlug: 'mode', isPopular: false, isNew: true, isPromo: false, rating: 4.4, reviewCount: 18, inStock: true },
    { id: 'p8', name: 'Smart TV 43" 4K', description: 'Téléviseur Smart TV 43 pouces, résolution 4K UHD, Android TV, WiFi intégré', price: 180000, image: '/images/products/tv.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: true, isPromo: false, rating: 4.3, reviewCount: 34, inStock: true },

    // Promotions
    { id: 'p9', name: 'PowerBank 20000mAh', description: 'Batterie externe 20000mAh, double port USB, charge rapide, compact et léger', price: 9500, oldPrice: 15000, image: '/images/products/powerbank.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: false, isPromo: true, rating: 4.2, reviewCount: 89, inStock: true },
    { id: 'p10', name: 'Clavier Gamer RGB', description: 'Clavier mécanique gaming, rétroéclairage RGB, switches mécaniques, anti-ghosting', price: 15000, oldPrice: 25000, image: '/images/products/keyboard.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: false, isPromo: true, rating: 4.5, reviewCount: 56, inStock: true },
    { id: 'p11', name: 'Montre Connectée Pro', description: 'Smartwatch avec suivi santé, GPS, notifications, autonomie 7 jours, écran AMOLED', price: 29000, oldPrice: 45000, image: '/images/products/watch.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: false, isPromo: true, rating: 4.6, reviewCount: 72, inStock: true },
    { id: 'p12', name: 'Enceinte JBL Portable', description: 'Enceinte Bluetooth portable JBL, son puissant, étanche IPX7, autonomie 12h', price: 22000, oldPrice: 35000, image: '/images/products/speaker.png', category: 'Électronique', categorySlug: 'electronique', isPopular: false, isNew: false, isPromo: true, rating: 4.7, reviewCount: 103, inStock: true },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: product,
      create: product,
    })
  }

  // Seed Reviews
  const reviews = [
    { id: 'r1', name: 'Afi Mensah', avatar: 'AM', rating: 5, comment: 'Livraison rapide et produit conforme ! Je suis très satisfaite de ma commande. Le téléphone est exactement comme décrit.', product: 'Samsung Galaxy A15', date: 'Il y a 2 jours' },
    { id: 'r2', name: 'Kofi Agyeman', avatar: 'KA', rating: 5, comment: 'Excellent service ! Le paiement à la livraison m\'a rassuré. Je recommande TogoShop à tous mes amis.', product: 'Nike Air Max 90', date: 'Il y a 5 jours' },
    { id: 'r3', name: 'Ama Dzokoto', avatar: 'AD', rating: 4, comment: 'Très beau tissu wax, les couleurs sont magnifiques. La livraison était rapide. Je commande encore !', product: 'Robe Africaine Wax', date: 'Il y a 1 semaine' },
    { id: 'r4', name: 'Kodjo Agbeko', avatar: 'KA', rating: 5, comment: 'Meilleur rapport qualité-prix ! Le MacBook est arrivé en parfait état. Merci TogoShop !', product: 'MacBook Air M2', date: 'Il y a 2 semaines' },
    { id: 'r5', name: 'Esi Lawson', avatar: 'EL', rating: 5, comment: 'J\'ai commandé pour la première fois et je suis impressionnée. Simple, rapide et fiable !', product: 'Enceinte JBL Portable', date: 'Il y a 3 semaines' },
  ]

  for (const review of reviews) {
    await prisma.review.upsert({
      where: { id: review.id },
      update: review,
      create: review,
    })
  }

  // Seed FAQ
  const faqs = [
    { id: 'faq1', question: 'Comment passer une commande ?', answer: 'C\'est très simple ! Parcourez nos produits, cliquez sur "Commander sur WhatsApp" sous le produit qui vous intéresse, et votre commande sera envoyée directement via WhatsApp. Notre équipe vous confirmera la commande en quelques minutes.', order: 1 },
    { id: 'faq2', question: 'Comment puis-je payer ?', answer: 'Nous proposons uniquement le paiement à la livraison. Vous payez en espèces lorsque vous recevez votre commande. Pas besoin de carte bancaire ni de compte en ligne. Payez uniquement lorsque vous recevez votre commande !', order: 2 },
    { id: 'faq3', question: 'Quels sont les délais de livraison ?', answer: 'La livraison à Lomé prend généralement 24 à 48 heures. Pour les autres villes du Togo, comptez 2 à 4 jours ouvrables. Vous serez contacté par téléphone avant la livraison.', order: 3 },
    { id: 'faq4', question: 'Puis-je retourner un produit ?', answer: 'Oui ! Vous avez 7 jours pour retourner un produit s\'il ne correspond pas à votre attente ou s\'il est défectueux. Contactez-nous via WhatsApp pour organiser le retour. Le remboursement est effectué à la récupération du produit.', order: 4 },
    { id: 'faq5', question: 'Quelles zones sont desservies ?', answer: 'Nous livrons dans tout le Togo ! Lomé, Sokodé, Kara, Atakpamé, Kpalimé et toutes les autres villes. Les frais de livraison varient selon la zone et sont indiqués lors de la confirmation de commande.', order: 5 },
    { id: 'faq6', question: 'Les produits sont-ils garantis ?', answer: 'Oui, tous nos produits électroniques bénéficient d\'une garantie de 3 à 12 mois selon le produit. Les conditions de garantie vous sont communiquées lors de la livraison.', order: 6 },
  ]

  for (const faq of faqs) {
    await prisma.fAQ.upsert({
      where: { id: faq.id },
      update: faq,
      create: faq,
    })
  }

  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
