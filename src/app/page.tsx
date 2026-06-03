'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, ShoppingCart, Menu, X, Star, ChevronRight,
  Phone, MapPin, Clock, Shield, Truck, MessageCircle,
  Heart, Eye, Zap, Tag, Users, Award, ChevronDown,
  ArrowUp, Facebook, Instagram, Mail, CheckCircle2,
  Package, CreditCard, HeadphonesIcon, Globe, Smartphone
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { useToast } from '@/hooks/use-toast'

// Types
interface Product {
  id: string
  name: string
  description: string
  price: number
  oldPrice?: number
  image: string
  category: string
  categorySlug: string
  isPopular: boolean
  isNew: boolean
  isPromo: boolean
  rating: number
  reviewCount: number
  inStock: boolean
}

interface Category {
  id: string
  name: string
  slug: string
  image: string
  icon: string
  order: number
}

interface Review {
  id: string
  name: string
  avatar: string
  rating: number
  comment: string
  product: string
  date: string
}

interface FAQItem {
  id: string
  question: string
  answer: string
  order: number
}

// WhatsApp config
const WHATSAPP_NUMBER = '22892222677'
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`

function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
}

function getWhatsAppLink(product: Product, quantity: number = 1): string {
  const message = encodeURIComponent(
    `Bonjour, je souhaite commander cet article.\n\n` +
    `📦 *${product.name}*\n` +
    `💰 Prix: ${formatPrice(product.price)}\n` +
    `📊 Quantité: ${quantity}\n\n` +
    `Merci de confirmer ma commande.`
  )
  return `${WHATSAPP_LINK}?text=${message}`
}

// Star Rating Component
function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const starSize = size === 'sm' ? 'size-3.5' : 'size-4'
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${starSize} ${i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
        />
      ))}
    </div>
  )
}

// Product Card Component
function ProductCard({ product, onOrder }: { product: Product; onOrder: (product: Product) => void }) {
  const [isLiked, setIsLiked] = useState(false)
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
    >
      <Card className="product-card group overflow-hidden border-0 shadow-md hover:shadow-xl py-0 gap-0">
        <div className="relative overflow-hidden">
          <div className="relative aspect-square bg-gray-50">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </div>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            {product.isNew && (
              <Badge className="bg-emerald-500 text-white border-0 text-[10px] px-2 py-0.5 font-bold">
                <Zap className="size-3 mr-0.5" /> NOUVEAU
              </Badge>
            )}
            {product.isPromo && discount > 0 && (
              <Badge className="bg-red-500 text-white border-0 text-[10px] px-2 py-0.5 font-bold promo-badge-shine">
                -{discount}%
              </Badge>
            )}
            {product.isPopular && !product.isNew && !product.isPromo && (
              <Badge className="bg-amber-500 text-white border-0 text-[10px] px-2 py-0.5 font-bold">
                <Heart className="size-3 mr-0.5 fill-current" /> TOP
              </Badge>
            )}
          </div>

          {/* Like button */}
          <button
            onClick={(e) => { e.preventDefault(); setIsLiked(!isLiked) }}
            className="absolute top-2 right-2 size-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            aria-label={isLiked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Heart className={`size-4 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
          </button>

          {/* Quick view overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
            <Button
              variant="secondary"
              size="sm"
              className="bg-white/95 backdrop-blur-sm text-gray-900 hover:bg-white shadow-lg gap-1.5 text-xs font-semibold"
              onClick={() => onOrder(product)}
            >
              <Eye className="size-3.5" /> Aperçu rapide
            </Button>
          </div>
        </div>

        <CardContent className="p-3 sm:p-4 flex flex-col gap-2">
          <p className="text-[11px] text-emerald-600 font-semibold uppercase tracking-wide">{product.category}</p>
          <h3 className="font-semibold text-sm leading-tight line-clamp-2 min-h-[2.5rem]">{product.name}</h3>

          <div className="flex items-center gap-2">
            <StarRating rating={product.rating} />
            <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-bold text-lg text-emerald-700">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.oldPrice)}</span>
            )}
          </div>

          <Button
            onClick={() => onOrder(product)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2 h-10 text-sm shadow-md shadow-emerald-200 hover:shadow-lg hover:shadow-emerald-300 transition-all"
            size="sm"
          >
            <MessageCircle className="size-4" />
            Commander sur WhatsApp
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Quick Order Modal
function QuickOrderModal({ product, isOpen, onClose }: { product: Product | null; isOpen: boolean; onClose: () => void }) {
  const [quantity, setQuantity] = useState(1)

  if (!product) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50 bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="relative">
              <div className="relative h-56 sm:h-64">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="400px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 size-8 rounded-full bg-white/90 flex items-center justify-center"
                >
                  <X className="size-4" />
                </button>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <Badge className="bg-emerald-500 text-white border-0 mb-2 text-[10px]">{product.category}</Badge>
                  <h3 className="text-xl font-bold">{product.name}</h3>
                </div>
              </div>

              <div className="p-5">
                <p className="text-sm text-gray-600 mb-3">{product.description}</p>

                <div className="flex items-center gap-2 mb-3">
                  <StarRating rating={product.rating} size="md" />
                  <span className="text-sm text-gray-500">({product.reviewCount} avis)</span>
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-2xl font-bold text-emerald-700">{formatPrice(product.price)}</span>
                  {product.oldPrice && (
                    <span className="text-sm text-gray-400 line-through">{formatPrice(product.oldPrice)}</span>
                  )}
                </div>

                <div className="flex items-center gap-4 mb-5">
                  <span className="text-sm font-medium text-gray-700">Quantité :</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="size-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-semibold">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="size-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-gray-500 ml-auto">
                    Total: <strong className="text-emerald-700">{formatPrice(product.price * quantity)}</strong>
                  </span>
                </div>

                <a
                  href={getWhatsAppLink(product, quantity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-full h-12 bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold rounded-xl gap-2 text-sm shadow-lg shadow-green-200 transition-all hover:shadow-xl hover:shadow-green-300"
                >
                  <MessageCircle className="size-5" />
                  Commander sur WhatsApp
                </a>

                <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <Shield className="size-3.5 text-emerald-600" />
                  Paiement à la livraison uniquement
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// Main Page Component
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [faqs, setFaqs] = useState<FAQItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [showSearch, setShowSearch] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const { toast } = useToast()

  // Fetch data on mount
  const hasFetchedRef = useRef(false)
  useEffect(() => {
    if (hasFetchedRef.current) return
    hasFetchedRef.current = true

    const loadData = async () => {
      try {
        const [productsRes, categoriesRes, reviewsRes, faqsRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
          fetch('/api/reviews'),
          fetch('/api/faq'),
        ])

        const [productsData, categoriesData, reviewsData, faqsData] = await Promise.all([
          productsRes.json(),
          categoriesRes.json(),
          reviewsRes.json(),
          faqsRes.json(),
        ])

        if (productsRes.ok) setProducts(productsData)
        if (categoriesRes.ok) setCategories(categoriesData)
        if (reviewsRes.ok) setReviews(reviewsData)
        if (faqsRes.ok) setFaqs(faqsData)
      } catch {
        toast({ title: 'Erreur', description: 'Impossible de charger les données', variant: 'destructive' })
      }
    }

    loadData()
  }, [toast])

  // Search
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      return
    }

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)

    searchTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
        if (res.ok) {
          const data = await res.json()
          setSearchResults(data)
        }
      } catch {
        // Silent fail for search
      }
    }, 300)

    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [searchQuery])

  // Scroll handling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
      setShowBackToTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleOrder = (product: Product) => {
    setSelectedProduct(product)
    setShowModal(true)
  }

  const popularProducts = products.filter(p => p.isPopular)
  const newProducts = products.filter(p => p.isNew)
  const promoProducts = products.filter(p => p.isPromo)

  const categoryIcons: Record<string, React.ReactNode> = {
    'Smartphone': <Smartphone className="size-6" />,
    'Shirt': <Heart className="size-6" />,
    'Sparkles': <Star className="size-6" />,
    'Home': <MapPin className="size-6" />,
    'UtensilsCrossed': <Package className="size-6" />,
    'Dumbbell': <Zap className="size-6" />,
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== NAVBAR ===== */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md'
            : 'bg-white shadow-sm'
        }`}
      >
        {/* Top bar */}
        <div className="bg-emerald-700 text-white text-xs py-1.5 hidden sm:block">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><Phone className="size-3" /> +228 92 22 26 77</span>
              <span className="flex items-center gap-1"><MapPin className="size-3" /> Lomé, Togo</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><Truck className="size-3" /> Livraison dans tout le Togo</span>
              <span className="flex items-center gap-1"><Shield className="size-3" /> Paiement à la livraison</span>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <nav className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <a href="#" className="flex items-center gap-2 shrink-0">
              <div className="relative size-10 sm:size-12">
                <Image
                  src="/images/logo.png"
                  alt="TogoShop"
                  fill
                  className="object-contain"
                  sizes="48px"
                  priority
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-emerald-700 leading-none">TogoShop</h1>
                <p className="text-[10px] text-gray-500 tracking-wide">Le meilleur de vos achats</p>
              </div>
            </a>

            {/* Search bar - desktop */}
            <div className="hidden md:flex relative flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 h-10 bg-gray-50 border-gray-200 focus-visible:ring-emerald-500 rounded-xl"
                />
                {searchResults.length > 0 && searchQuery.trim().length >= 2 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                    <div className="max-h-72 overflow-y-auto custom-scrollbar">
                      {searchResults.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => { handleOrder(p); setSearchQuery(''); setSearchResults([]) }}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 w-full text-left transition-colors"
                        >
                          <div className="relative size-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                            <Image src={p.image} alt={p.name} fill className="object-cover" sizes="48px" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{p.name}</p>
                            <p className="text-emerald-600 font-bold text-sm">{formatPrice(p.price)}</p>
                          </div>
                          <MessageCircle className="size-4 text-emerald-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Search toggle - mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-gray-600 hover:text-emerald-600 hover:bg-emerald-50"
                onClick={() => setShowSearch(!showSearch)}
                aria-label="Rechercher"
              >
                <Search className="size-5" />
              </Button>

              {/* CTA */}
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-green-100 transition-all hover:shadow-lg hover:shadow-green-200"
              >
                <MessageCircle className="size-4" />
                Nous contacter
              </a>

              {/* Mobile menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="sm:hidden text-gray-600">
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
                  <div className="flex flex-col gap-6 mt-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative size-12">
                        <Image src="/images/logo.png" alt="TogoShop" fill className="object-contain" sizes="48px" />
                      </div>
                      <div>
                        <h2 className="font-bold text-emerald-700">TogoShop</h2>
                        <p className="text-xs text-gray-500">Le meilleur de vos achats</p>
                      </div>
                    </div>
                    <nav className="flex flex-col gap-1">
                      {['Accueil', 'Catégories', 'Promotions', 'Nouveautés', 'Avis clients', 'FAQ'].map((item) => (
                        <a
                          key={item}
                          href={`#${item.toLowerCase().replace(/é/g, 'e').replace(/\s/g, '-')}`}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                        >
                          {item}
                          <ChevronRight className="size-4 text-gray-400" />
                        </a>
                      ))}
                    </nav>
                    <a
                      href={WHATSAPP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl font-semibold shadow-md"
                    >
                      <MessageCircle className="size-5" />
                      Commander sur WhatsApp
                    </a>
                    <div className="flex items-center gap-3 text-sm text-gray-600 mt-2">
                      <Phone className="size-4 text-emerald-600" />
                      +228 92 22 26 77
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Mobile search bar */}
          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden"
              >
                <div className="relative pt-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 mt-1.5" />
                  <Input
                    type="text"
                    placeholder="Rechercher un produit..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-10 h-10 bg-gray-50 border-gray-200 focus-visible:ring-emerald-500 rounded-xl"
                    autoFocus
                  />
                  <button
                    onClick={() => { setShowSearch(false); setSearchQuery('') }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 mt-1.5"
                  >
                    <X className="size-4 text-gray-400" />
                  </button>
                </div>
                {searchResults.length > 0 && searchQuery.trim().length >= 2 && (
                  <div className="mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                      {searchResults.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => { handleOrder(p); setSearchQuery(''); setSearchResults([]); setShowSearch(false) }}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 w-full text-left transition-colors border-b border-gray-50 last:border-0"
                        >
                          <div className="relative size-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                            <Image src={p.image} alt={p.name} fill className="object-cover" sizes="40px" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{p.name}</p>
                            <p className="text-emerald-600 font-bold text-xs">{formatPrice(p.price)}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 pt-[68px] sm:pt-[104px]">
        {/* ===== HERO SECTION ===== */}
        <section id="accueil" className="relative overflow-hidden">
          <Carousel opts={{ loop: true }} className="w-full">
            <CarouselContent>
              <CarouselItem>
                <div className="relative h-[420px] sm:h-[520px] md:h-[580px]">
                  <Image
                    src="/images/banners/hero-1.png"
                    alt="TogoShop - Le meilleur de vos achats"
                    fill
                    className="object-cover"
                    sizes="100vw"
                    priority
                  />
                  <div className="hero-gradient absolute inset-0" />
                  <div className="absolute inset-0 flex items-center">
                    <div className="max-w-7xl mx-auto px-4 w-full">
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-lg"
                      >
                        <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm mb-4 px-3 py-1 text-sm">
                          <Zap className="size-3.5 mr-1" /> Nouveau !
                        </Badge>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                          Le meilleur de vos achats, <span className="text-amber-300">livré chez vous</span>
                        </h2>
                        <p className="text-white/90 text-base sm:text-lg mb-6 leading-relaxed">
                          Découvrez nos produits à des prix imbattables. Paiement à la livraison dans tout le Togo.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <a
                            href="#produits-populaires"
                            className="inline-flex items-center justify-center gap-2 bg-white text-emerald-700 px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all"
                          >
                            <ShoppingCart className="size-4" />
                            Voir les produits
                          </a>
                          <a
                            href={WHATSAPP_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-[#20BD5A] transition-all"
                          >
                            <MessageCircle className="size-4" />
                            Commander sur WhatsApp
                          </a>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
              <CarouselItem>
                <div className="relative h-[420px] sm:h-[520px] md:h-[580px]">
                  <Image
                    src="/images/banners/hero-2.png"
                    alt="Promotions TogoShop"
                    fill
                    className="object-cover"
                    sizes="100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600/85 via-orange-500/85 to-amber-500/85" />
                  <div className="absolute inset-0 flex items-center">
                    <div className="max-w-7xl mx-auto px-4 w-full">
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="max-w-lg"
                      >
                        <Badge className="bg-white/25 text-white border-0 backdrop-blur-sm mb-4 px-3 py-1 text-sm animate-pulse">
                          <Tag className="size-3.5 mr-1" /> Offre limitée
                        </Badge>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                          Promotions <span className="text-amber-200">jusqu&apos;à -40%</span>
                        </h2>
                        <p className="text-white/90 text-base sm:text-lg mb-6 leading-relaxed">
                          Profitez de nos offres exceptionnelles. Livraison rapide et paiement à la livraison !
                        </p>
                        <a
                          href="#promotions"
                          className="inline-flex items-center justify-center gap-2 bg-white text-red-600 px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all"
                        >
                          <Zap className="size-4" />
                          Voir les promos
                        </a>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            </CarouselContent>
            <CarouselPrevious className="left-4 bg-white/20 border-0 text-white hover:bg-white/30 backdrop-blur-sm" />
            <CarouselNext className="right-4 bg-white/20 border-0 text-white hover:bg-white/30 backdrop-blur-sm" />
          </Carousel>

          {/* Trust badges below hero */}
          <div className="bg-white border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { icon: <Truck className="size-5 text-emerald-600" />, title: 'Livraison rapide', desc: 'Dans tout le Togo' },
                  { icon: <Shield className="size-5 text-emerald-600" />, title: 'Paiement à la livraison', desc: 'Payez en recevant' },
                  { icon: <CheckCircle2 className="size-5 text-emerald-600" />, title: 'Produits authentiques', desc: 'Garantie qualité' },
                  { icon: <HeadphonesIcon className="size-5 text-emerald-600" />, title: 'Support WhatsApp', desc: 'Réponse rapide' },
                ].map((badge, i) => (
                  <div key={i} className="flex items-center gap-2.5 px-2 sm:px-3 py-1.5">
                    <div className="shrink-0">{badge.icon}</div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-gray-900 truncate">{badge.title}</p>
                      <p className="text-[10px] sm:text-xs text-gray-500 truncate">{badge.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===== CATEGORIES SECTION ===== */}
        <section id="categories" className="py-10 sm:py-14 bg-gray-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-3">Catégories</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Explorez nos catégories</h2>
              <p className="text-gray-500 mt-2 text-sm sm:text-base">Trouvez facilement ce que vous cherchez</p>
            </motion.div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4 stagger-children">
              {categories.map((cat) => (
                <a
                  key={cat.id}
                  href={`#produits-populaires`}
                  className="group flex flex-col items-center gap-3 p-4 sm:p-5 bg-white rounded-2xl shadow-sm hover:shadow-lg border border-gray-100 hover:border-emerald-200 transition-all duration-300"
                >
                  <div className="relative size-16 sm:size-20 rounded-2xl overflow-hidden bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover p-2 group-hover:scale-110 transition-transform duration-300"
                      sizes="80px"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-emerald-700 text-center transition-colors">
                    {cat.name}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===== POPULAR PRODUCTS ===== */}
        <section id="produits-populaires" className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-8"
            >
              <div>
                <Badge className="bg-amber-50 text-amber-700 border-amber-200 mb-3">
                  <Heart className="size-3 mr-1 fill-current" /> Populaire
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Produits les plus vendus</h2>
                <p className="text-gray-500 mt-1 text-sm">Les favoris de nos clients</p>
              </div>
              <a href="#promotions" className="hidden sm:flex items-center gap-1 text-emerald-600 font-semibold text-sm hover:gap-2 transition-all">
                Voir tout <ChevronRight className="size-4" />
              </a>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {popularProducts.map((product) => (
                <ProductCard key={product.id} product={product} onOrder={handleOrder} />
              ))}
            </div>
          </div>
        </section>

        {/* ===== PROMO BANNER ===== */}
        <section className="py-6 sm:py-8">
          <div className="max-w-7xl mx-auto px-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 p-6 sm:p-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <Badge className="bg-white/20 text-white border-0 mb-3 text-sm">🔥 Offre spéciale</Badge>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">Payez uniquement à la livraison !</h3>
                  <p className="text-white/80 text-sm sm:text-base max-w-md">
                    Pas besoin de carte bancaire. Recevez votre commande, vérifiez-la, puis payez en espèces. Simple et sécurisé !
                  </p>
                </div>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-2 bg-white text-emerald-700 px-6 py-3.5 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all"
                >
                  <MessageCircle className="size-5" />
                  Commander maintenant
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== PROMOTIONS ===== */}
        <section id="promotions" className="py-10 sm:py-14 bg-gray-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-8"
            >
              <div>
                <Badge className="bg-red-50 text-red-600 border-red-200 mb-3">
                  <Tag className="size-3 mr-1" /> Promo
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Offres exceptionnelles</h2>
                <p className="text-gray-500 mt-1 text-sm">Profitez de nos meilleures promotions</p>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {promoProducts.map((product) => (
                <ProductCard key={product.id} product={product} onOrder={handleOrder} />
              ))}
            </div>
          </div>
        </section>

        {/* ===== NEW ARRIVALS ===== */}
        <section id="nouveautes" className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-8"
            >
              <div>
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-3">
                  <Zap className="size-3 mr-1" /> Nouveau
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Dernières nouveautés</h2>
                <p className="text-gray-500 mt-1 text-sm">Les produits qui viennent d&apos;arriver</p>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} onOrder={handleOrder} />
              ))}
            </div>
          </div>
        </section>

        {/* ===== TRUST STATS ===== */}
        <section className="py-12 sm:py-16 bg-emerald-700">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
              {[
                { icon: <Users className="size-8" />, value: '5,000+', label: 'Clients satisfaits' },
                { icon: <Package className="size-8" />, value: '10,000+', label: 'Commandes livrées' },
                { icon: <Star className="size-8" />, value: '4.8/5', label: 'Note moyenne' },
                { icon: <Award className="size-8" />, value: '98%', label: 'Taux de satisfaction' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="flex justify-center text-emerald-200 mb-3">{stat.icon}</div>
                  <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-emerald-200 text-xs sm:text-sm mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CUSTOMER REVIEWS ===== */}
        <section id="avis-clients" className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <Badge className="bg-amber-50 text-amber-700 border-amber-200 mb-3">
                <Star className="size-3 mr-1 fill-current" /> Avis
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Ce que disent nos clients</h2>
              <p className="text-gray-500 mt-2 text-sm sm:text-base">Des milliers de clients nous font confiance</p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {reviews.map((review, i) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-0 shadow-md hover:shadow-lg transition-shadow py-0 gap-0">
                    <CardContent className="p-5 sm:p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm shrink-0">
                          {review.avatar}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-gray-900">{review.name}</p>
                          <p className="text-xs text-gray-500">{review.date}</p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size="md" />
                      <p className="mt-3 text-sm text-gray-600 leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                      <p className="mt-3 text-xs text-emerald-600 font-medium">Achat : {review.product}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== HOW TO ORDER ===== */}
        <section className="py-10 sm:py-14 bg-gray-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-3">Simple</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Comment commander ?</h2>
              <p className="text-gray-500 mt-2 text-sm sm:text-base">En 3 étapes simples, votre commande est passée !</p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
              {[
                {
                  step: '1',
                  icon: <Search className="size-7" />,
                  title: 'Choisissez votre produit',
                  desc: 'Parcourez notre catalogue et trouvez ce qui vous plaît',
                },
                {
                  step: '2',
                  icon: <MessageCircle className="size-7" />,
                  title: 'Commandez sur WhatsApp',
                  desc: 'Cliquez sur le bouton "Commander" et envoyez le message prérempli',
                },
                {
                  step: '3',
                  icon: <Truck className="size-7" />,
                  title: 'Recevez et payez',
                  desc: 'Payez en espèces uniquement lorsque vous recevez votre commande',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <Card className="border-0 shadow-md text-center py-0 gap-0 relative overflow-hidden">
                    <div className="absolute top-0 right-0 size-20 bg-emerald-50 rounded-bl-[80px]" />
                    <span className="absolute top-3 right-4 text-3xl font-black text-emerald-100">{item.step}</span>
                    <CardContent className="p-6 sm:p-8">
                      <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-emerald-100 text-emerald-700 mb-4">
                        {item.icon}
                      </div>
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                      <p className="text-gray-500 text-sm">{item.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-8">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-5 py-2.5 rounded-full text-sm font-semibold">
                <Shield className="size-4" />
                Payez uniquement lorsque vous recevez votre commande
              </div>
            </div>
          </div>
        </section>

        {/* ===== FAQ SECTION ===== */}
        <section id="faq" className="py-10 sm:py-14">
          <div className="max-w-3xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-3">
                <ChevronDown className="size-3 mr-1" /> FAQ
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Questions fréquentes</h2>
              <p className="text-gray-500 mt-2 text-sm sm:text-base">Tout ce que vous devez savoir</p>
            </motion.div>

            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq) => (
                <AccordionItem
                  key={faq.id}
                  value={faq.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 overflow-hidden data-[state=open]:shadow-md transition-shadow"
                >
                  <AccordionTrigger className="text-left text-sm sm:text-base font-semibold hover:no-underline py-4">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 text-sm leading-relaxed pb-4">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ===== CTA SECTION ===== */}
        <section className="py-10 sm:py-14 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4">
                Prêt à commander ?
              </h2>
              <p className="text-white/80 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
                Rejoignez plus de 5,000 clients satisfaits. Commandez maintenant sur WhatsApp et recevez votre produit chez vous !
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-8 py-4 rounded-xl font-bold text-base shadow-xl hover:bg-[#20BD5A] transition-all whatsapp-pulse"
                >
                  <MessageCircle className="size-5" />
                  Commander sur WhatsApp
                </a>
                <a
                  href="tel:+22892222677"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm text-white border border-white/30 px-8 py-4 rounded-xl font-bold text-base hover:bg-white/20 transition-all"
                >
                  <Phone className="size-5" />
                  Appeler maintenant
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="relative size-10">
                  <Image src="/images/logo.png" alt="TogoShop" fill className="object-contain brightness-0 invert" sizes="40px" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">TogoShop</h3>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                Le meilleur de vos achats, livré chez vous. Boutique en ligne n°1 au Togo avec paiement à la livraison.
              </p>
              <div className="flex gap-3">
                <a href="#" className="size-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors" aria-label="Facebook">
                  <Facebook className="size-4" />
                </a>
                <a href="#" className="size-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors" aria-label="Instagram">
                  <Instagram className="size-4" />
                </a>
                <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="size-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-[#25D366] transition-colors" aria-label="WhatsApp">
                  <MessageCircle className="size-4" />
                </a>
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Boutique</h4>
              <ul className="space-y-2.5">
                {['Électronique', 'Mode & Vêtements', 'Beauté & Santé', 'Maison & Bureau', 'Promotions', 'Nouveautés'].map((link) => (
                  <li key={link}>
                    <a href="#produits-populaires" className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Aide</h4>
              <ul className="space-y-2.5">
                {['Comment commander', 'Paiement à la livraison', 'Livraison', 'Retours & échanges', 'FAQ', 'Contactez-nous'].map((link) => (
                  <li key={link}>
                    <a href="#faq" className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Contact</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5">
                  <Phone className="size-4 mt-0.5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm text-white font-medium">+228 92 22 26 77</p>
                    <p className="text-xs text-gray-500">WhatsApp & Appels</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="size-4 mt-0.5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm text-white font-medium">Lomé, Togo</p>
                    <p className="text-xs text-gray-500">Siège social</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="size-4 mt-0.5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm text-white font-medium">Lun - Sam: 8h - 20h</p>
                    <p className="text-xs text-gray-500">Heures d&apos;ouverture</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="size-4 mt-0.5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm text-white font-medium">contact@togoshop.tg</p>
                    <p className="text-xs text-gray-500">Email</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Payment & Trust */}
          <div className="border-t border-gray-800 pt-6 mb-6">
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <CreditCard className="size-4 text-emerald-500" />
                <span>Paiement à la livraison</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="size-4 text-emerald-500" />
                <span>Produits authentiques</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="size-4 text-emerald-500" />
                <span>Livraison dans tout le Togo</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="size-4 text-emerald-500" />
                <span>Commande via WhatsApp</span>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} TogoShop. Tous droits réservés.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-emerald-400 transition-colors">Mentions légales</a>
              <a href="#" className="hover:text-emerald-400 transition-colors">Politique de confidentialité</a>
              <a href="#" className="hover:text-emerald-400 transition-colors">CGV</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ===== FLOATING WHATSAPP BUTTON ===== */}
      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 size-14 sm:size-16 bg-[#25D366] rounded-full flex items-center justify-center shadow-2xl shadow-green-300 hover:bg-[#20BD5A] transition-all hover:scale-110 whatsapp-pulse"
        aria-label="Commander sur WhatsApp"
      >
        <MessageCircle className="size-6 sm:size-7 text-white" />
      </a>

      {/* ===== BACK TO TOP ===== */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 left-6 z-50 size-10 bg-gray-900/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white shadow-lg hover:bg-gray-900 transition-colors"
            aria-label="Retour en haut"
          >
            <ArrowUp className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ===== QUICK ORDER MODAL ===== */}
      <QuickOrderModal
        product={selectedProduct}
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedProduct(null) }}
      />
    </div>
  )
}
