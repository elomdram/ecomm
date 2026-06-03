import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Admin user
  const hashedPassword = await hash('admin123', 12)
  await prisma.user.upsert({
    where: { phone: '22870000000' },
    update: {},
    create: {
      id: 'admin1',
      name: 'Leonson Kpodar',
      phone: '22870000000',
      email: 'admin@leonsonkpodar.com',
      password: hashedPassword,
      quartier: 'Centre-ville',
      ville: 'Lomé',
      adresse: 'Rue principale',
      role: 'admin',
    },
  })

  // Categories
  const categories = [
    { id: 'cat1', name: 'Smartphones', slug: 'smartphones', image: '/images/categories/smartphones.png', icon: 'Smartphone', order: 1 },
    { id: 'cat2', name: 'Tablettes', slug: 'tablettes', image: '/images/categories/ordinateurs.png', icon: 'Tablet', order: 2 },
    { id: 'cat3', name: 'Ordinateurs', slug: 'ordinateurs', image: '/images/categories/ordinateurs.png', icon: 'Laptop', order: 3 },
    { id: 'cat4', name: 'Téléviseurs', slug: 'televiseurs', image: '/images/categories/tv.png', icon: 'Tv', order: 4 },
    { id: 'cat5', name: 'Réfrigérateurs', slug: 'refrigerateurs', image: '/images/categories/electromenager.png', icon: 'Refrigerator', order: 5 },
    { id: 'cat6', name: 'Congélateurs', slug: 'congelateurs', image: '/images/categories/electromenager.png', icon: 'Freezer', order: 6 },
    { id: 'cat7', name: 'Climatiseurs', slug: 'climatiseurs', image: '/images/categories/electromenager.png', icon: 'Wind', order: 7 },
    { id: 'cat8', name: 'Machines à laver', slug: 'machines-a-laver', image: '/images/categories/electromenager.png', icon: 'WashingMachine', order: 8 },
    { id: 'cat9', name: 'Cuisinières', slug: 'cuisinieres', image: '/images/categories/electromenager.png', icon: 'Flame', order: 9 },
    { id: 'cat10', name: 'Petits appareils', slug: 'petits-appareils', image: '/images/categories/accessoires.png', icon: 'Blender', order: 10 },
    { id: 'cat11', name: 'Accessoires', slug: 'accessoires', image: '/images/categories/accessoires.png', icon: 'Cable', order: 11 },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({ where: { id: cat.id }, update: cat, create: cat })
  }

  // Products
  const products = [
    { id: 'p1', name: 'Samsung Galaxy S24 Ultra', description: 'Smartphone haut de gamme Samsung Galaxy S24 Ultra avec S Pen, caméra 200MP, écran Dynamic AMOLED 6.8"', price: 650000, oldPrice: 720000, images: '/images/products/phone1.png', specs: 'Écran: 6.8" Dynamic AMOLED|Processeur: Snapdragon 8 Gen 3|RAM: 12GB|Stockage: 256GB|Caméra: 200MP|Batterie: 5000mAh|S Pen inclus', stock: 15, isPopular: true, isNew: true, isPromo: true, rating: 4.9, reviewCount: 89, category: 'Smartphones', categorySlug: 'smartphones' },
    { id: 'p2', name: 'iPhone 15 Pro Max', description: 'Apple iPhone 15 Pro Max, puce A17 Pro, caméra 48MP, écran Super Retina XDR 6.7", titane', price: 780000, images: '/images/products/phone2.png', specs: 'Écran: 6.7" Super Retina XDR|Processeur: A17 Pro|RAM: 8GB|Stockage: 256GB|Caméra: 48MP+12MP+12MP|Batterie: 4441mAh|Titane', stock: 10, isPopular: true, isNew: false, isPromo: false, rating: 4.9, reviewCount: 134, category: 'Smartphones', categorySlug: 'smartphones' },
    { id: 'p3', name: 'Samsung Galaxy Tab S9 FE', description: 'Tablette Samsung Galaxy Tab S9 FE, écran 10.9", S Pen inclus, 128GB, étanche IP68', price: 195000, oldPrice: 230000, images: '/images/products/tablet1.png', specs: 'Écran: 10.9" TFT|Processeur: Exynos 1380|RAM: 6GB|Stockage: 128GB|Caméra: 8MP|Batterie: 8000mAh|S Pen inclus|IP68', stock: 12, isPopular: true, isNew: false, isPromo: true, rating: 4.6, reviewCount: 56, category: 'Tablettes', categorySlug: 'tablettes' },
    { id: 'p4', name: 'MacBook Air M2', description: 'Apple MacBook Air M2, puce M2, 8GB RAM, 256GB SSD, écran Retina 13.6", fin Space Gray', price: 620000, images: '/images/products/laptop1.png', specs: 'Écran: 13.6" Retina|Processeur: Apple M2|RAM: 8GB|Stockage: 256GB SSD|Autonomie: 18h|Poids: 1.24kg|Thunderbolt 4', stock: 8, isPopular: true, isNew: false, isPromo: false, rating: 4.8, reviewCount: 67, category: 'Ordinateurs', categorySlug: 'ordinateurs' },
    { id: 'p5', name: 'Samsung Smart TV 55" 4K', description: 'Téléviseur Samsung 55 pouces, résolution 4K UHD, Smart TV Tizen, HDR10+, son Dolby Atmos', price: 285000, oldPrice: 340000, images: '/images/products/tv1.png', specs: 'Taille: 55"|Résolution: 4K UHD|Smart TV: Tizen|HDR: HDR10+|Son: Dolby Atmos 20W|HDMI: 3|USB: 2|WiFi intégré', stock: 6, isPopular: false, isNew: true, isPromo: true, rating: 4.7, reviewCount: 45, category: 'Téléviseurs', categorySlug: 'televiseurs' },
    { id: 'p6', name: 'Réfrigérateur LG Double Porte 340L', description: 'Réfrigérateur LG double porte 340 litres, No Frost, classe A+, couleur argent', price: 320000, images: '/images/products/fridge1.png', specs: 'Capacité: 340L|Type: Double porte|Froid: No Frost|Classe: A+|Coloris: Argent|Dimensions: 171x59x65cm|Garantie: 2 ans', stock: 5, isPopular: false, isNew: false, isPromo: false, rating: 4.5, reviewCount: 38, category: 'Réfrigérateurs', categorySlug: 'refrigerateurs' },
    { id: 'p7', name: 'Congélateur Horizontal 250L', description: 'Congélateur coffre 250 litres, thermostat réglable, dégivrage manuel, blanc', price: 180000, oldPrice: 210000, images: '/images/products/freezer1.png', specs: 'Capacité: 250L|Type: Coffre horizontal|Thermostat: Réglable|Dégivrage: Manuel|Coloris: Blanc|Dimensions: 96x56x86cm|Garantie: 2 ans', stock: 7, isPopular: false, isNew: false, isPromo: true, rating: 4.3, reviewCount: 29, category: 'Congélateurs', categorySlug: 'congelateurs' },
    { id: 'p8', name: 'Climatiseur Samsung 12000 BTU', description: 'Climatiseur split Samsung 12000 BTU, mode chaud/froid, Wi-Fi, classe A++, filtre antibactérien', price: 245000, images: '/images/products/ac1.png', specs: 'Puissance: 12000 BTU|Type: Split|Modes: Chaud/Froid|Wi-Fi: Oui|Classe: A++|Filtre: Antibactérien|Refrigerant: R32|Garantie: 3 ans', stock: 9, isPopular: false, isNew: true, isPromo: false, rating: 4.6, reviewCount: 42, category: 'Climatiseurs', categorySlug: 'climatiseurs' },
    { id: 'p9', name: 'Machine à laver Samsung 7Kg', description: 'Machine à laver frontale Samsung 7Kg, 1200 tours, Digital Inverter, 15 programmes', price: 275000, oldPrice: 310000, images: '/images/products/washer1.png', specs: 'Capacité: 7Kg|Vitesse: 1200 tours|Moteur: Digital Inverter|Programmes: 15|Classe: A+++|Coloris: Blanc|Dimensions: 85x60x55cm|Garantie: 3 ans', stock: 4, isPopular: false, isNew: false, isPromo: true, rating: 4.4, reviewCount: 31, category: 'Machines à laver', categorySlug: 'machines-a-laver' },
    { id: 'p10', name: 'Cuisinière 4 Feux + Four', description: 'Cuisinière gaz 4 feux avec four, allumage automatique, grille émaillée, inox', price: 155000, images: '/images/products/stove1.png', specs: 'Feux: 4|Four: Oui|Allumage: Automatique|Grille: Émaillée|Coloris: Inox|Dimensions: 85x60x60cm|Type: Gaz|Garantie: 2 ans', stock: 11, isPopular: false, isNew: false, isPromo: false, rating: 4.2, reviewCount: 24, category: 'Cuisinières', categorySlug: 'cuisinieres' },
    { id: 'p11', name: 'Ecouteurs Bluetooth Pro', description: 'Ecouteurs sans fil avec réduction de bruit active, autonomie 36h, son Hi-Fi, étui de charge', price: 18000, oldPrice: 25000, images: '/images/products/earbuds1.png', specs: 'Type: Intra-auriculaire|ANC: Oui|Autonomie: 36h|Bluetooth: 5.3|Étui: Charge sans fil|Résistance: IPX5|Micro: Oui', stock: 50, isPopular: false, isNew: true, isPromo: true, rating: 4.5, reviewCount: 87, category: 'Accessoires', categorySlug: 'accessoires' },
    { id: 'p12', name: 'PowerBank 20000mAh', description: 'Batterie externe 20000mAh, double port USB, charge rapide 22.5W, compact et léger', price: 12000, images: '/images/products/powerbank1.png', specs: 'Capacité: 20000mAh|Ports: 2 USB + Type-C|Charge rapide: 22.5W|Poids: 340g|LED: Indicateur|Entrée: Type-C & Micro-USB', stock: 45, isPopular: false, isNew: false, isPromo: false, rating: 4.3, reviewCount: 112, category: 'Accessoires', categorySlug: 'accessoires' },
    { id: 'p13', name: 'Montre Connectée Pro', description: 'Smartwatch avec suivi santé, GPS, notifications, autonomie 7 jours, écran AMOLED 1.43"', price: 32000, oldPrice: 45000, images: '/images/products/watch1.png', specs: 'Écran: 1.43" AMOLED|GPS: Oui|Autonomie: 7 jours|Capteurs: Rythme cardiaque, SpO2, sommeil|Étanche: 5ATM|Bluetooth: 5.2', stock: 30, isPopular: false, isNew: true, isPromo: true, rating: 4.6, reviewCount: 65, category: 'Accessoires', categorySlug: 'accessoires' },
    { id: 'p14', name: 'Blender Mixeur 1.5L', description: 'Blender mixeur 1.5 litres, 6 lames, 3 vitesses + pulse, 350W, couvercle sécurité', price: 22000, images: '/images/products/blender1.png', specs: 'Capacité: 1.5L|Puissance: 350W|Lames: 6|Vitesses: 3 + Pulse|Couvercle: Sécurité|Jarre: Verre|Coloris: Noir/Inox', stock: 20, isPopular: false, isNew: false, isPromo: false, rating: 4.1, reviewCount: 33, category: 'Petits appareils', categorySlug: 'petits-appareils' },
  ]

  for (const product of products) {
    await prisma.product.upsert({ where: { id: product.id }, update: product, create: product })
  }

  // FAQs
  const faqs = [
    { id: 'faq1', question: 'Comment passer une commande ?', answer: "Parcourez nos produits, ajoutez-les au panier, puis validez votre commande. Vous serez redirigé vers WhatsApp pour confirmer. Vous pouvez aussi cliquer directement sur « Commander sur WhatsApp » sur la fiche produit.", order: 1 },
    { id: 'faq2', question: 'Comment puis-je payer ?', answer: "Nous proposons uniquement le paiement à la livraison. Vous payez en espèces lorsque vous recevez votre commande. Pas besoin de carte bancaire ni de compte en ligne. Payez uniquement lorsque vous recevez votre commande !", order: 2 },
    { id: 'faq3', question: 'Quels sont les délais de livraison ?', answer: "La livraison à Lomé prend 24 à 48 heures. Pour les autres villes du Togo, comptez 2 à 5 jours ouvrables. Vous serez contacté par téléphone avant la livraison.", order: 3 },
    { id: 'faq4', question: 'Puis-je retourner un produit ?', answer: "Oui ! Vous avez 7 jours pour retourner un produit s'il ne correspond pas à votre attente ou s'il est défectueux. Contactez-nous via WhatsApp pour organiser le retour.", order: 4 },
    { id: 'faq5', question: 'Quelles zones sont desservies ?', answer: "Nous livrons dans tout le Togo ! Lomé, Sokodé, Kara, Atakpamé, Kpalimé et toutes les autres villes. Les frais de livraison varient selon la zone.", order: 5 },
    { id: 'faq6', question: 'Les produits sont-ils garantis ?', answer: "Oui, tous nos produits bénéficient d'une garantie de 1 à 3 ans selon le produit et la marque. Les conditions de garantie vous sont communiquées lors de la livraison.", order: 6 },
  ]

  for (const faq of faqs) {
    await prisma.fAQ.upsert({ where: { id: faq.id }, update: faq, create: faq })
  }

  console.log('✅ Seed completed successfully!')
  console.log('🔑 Admin: phone=22870000000, password=admin123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
