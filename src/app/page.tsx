'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useStore, type ViewType, type CartItem, type User } from '@/store/useStore'
import { useToast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import {
  ShoppingCart, User as UserIcon, Search, Menu, Heart, Star, Phone,
  Truck, Shield, HelpCircle, ChevronRight, ChevronLeft, Minus, Plus,
  Trash2, MapPin, MessageCircle, Home, Package, Users, BarChart3,
  Edit, Eye, CheckCircle, XCircle, Clock, ArrowLeft, LogOut, Settings,
  Smartphone, Tv, Laptop, Wind, Flame, Cable, X, AlertCircle, Store,
  CreditCard, RefreshCw, Globe, Zap, Award, ShieldCheck
} from 'lucide-react'

// ─── Constants ────────────────────────────────────────────────────
const WHATSAPP_NUMBER = '22870313179'
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`

function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
}

function getWhatsAppOrderLink(
  items: CartItem[], total: number, name: string, phone: string,
  quartier: string, ville: string, adresse: string
): string {
  const itemsList = items.map(i => `• ${i.name} x${i.quantity} - ${formatPrice(i.price * i.quantity)}`).join('\n')
  const message = encodeURIComponent(
    `Bonjour Leonson Kpodar,\n\nJe souhaite commander les articles suivants :\n\n${itemsList}\n\nMontant total : ${formatPrice(total)}\n\nNom : ${name}\nTéléphone : ${phone}\nQuartier : ${quartier}\nVille : ${ville}\nAdresse : ${adresse}\n\nPaiement : À la livraison\n\nMerci.`
  )
  return `${WHATSAPP_LINK}?text=${message}`
}

function getDiscountPercent(price: number, oldPrice: number): number {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

// ─── API Types ────────────────────────────────────────────────────
interface Product {
  id: string; name: string; description: string; price: number; oldPrice: number | null
  images: string; specs: string; stock: number; isPopular: boolean; isNew: boolean
  isPromo: boolean; rating: number; reviewCount: number; category: string
  categorySlug: string; createdAt: string; categoryRel?: { name: string; slug: string }
}

interface Category {
  id: string; name: string; slug: string; image: string; icon: string; order: number
  _count?: { products: number }
}

interface FAQ { id: string; question: string; answer: string; order: number }

interface OrderItem {
  id: string; productId: string; name: string; price: number; quantity: number; image: string
}

interface Order {
  id: string; userId: string | null; userName: string; userPhone: string; quartier: string
  ville: string; adresse: string; total: number; status: string; items: OrderItem[]
  createdAt: string; user?: { id: string; name: string; phone: string }
}

interface AdminStats {
  totalOrders: number; totalCustomers: number; totalRevenue: number; productsCount: number
}

interface TopSellingProduct {
  productId: string; name: string; image: string; totalQuantity: number; price: number
}

interface Customer {
  id: string; name: string; phone: string; email: string | null
  quartier: string | null; ville: string | null; adresse: string | null
  createdAt: string; totalOrders: number; totalSpent: number
}

// ─── Star Rating Component ────────────────────────────────────────
function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}
        />
      ))}
    </div>
  )
}

// ─── Product Card ─────────────────────────────────────────────────
function ProductCard({ product, onNavigate, onAddToCart }: {
  product: Product
  onNavigate: (view: ViewType, data?: { productId?: string; category?: string }) => void
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void
}) {
  const discount = product.oldPrice ? getDiscountPercent(product.price, product.oldPrice) : 0
  const mainImage = product.images?.split(',')[0] || '/images/placeholder.png'

  return (
    <Card className="product-card group overflow-hidden border border-border/60 rounded-xl">
      <div className="relative aspect-square overflow-hidden bg-muted/30 cursor-pointer"
        onClick={() => onNavigate('product', { productId: product.id })}>
        <Image src={mainImage} alt={product.name} fill className="object-contain p-2 group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isNew && <Badge className="bg-green-600 text-white text-[10px] px-1.5 py-0.5">NOUVEAU</Badge>}
          {discount > 0 && <Badge className="bg-accent-orange text-white text-[10px] px-1.5 py-0.5 promo-badge-shine">-{discount}%</Badge>}
          {product.isPopular && <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">TOP</Badge>}
        </div>
        <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white shadow-sm transition-colors" aria-label="Favoris">
          <Heart size={16} className="text-muted-foreground hover:text-red-500 transition-colors" />
        </button>
      </div>
      <CardContent className="p-3 space-y-1.5">
        {product.category && (
          <p className="text-[10px] uppercase tracking-wider text-primary font-semibold">{product.category}</p>
        )}
        <h3 className="text-sm font-medium line-clamp-2 leading-tight min-h-[2.5rem] cursor-pointer hover:text-primary transition-colors"
          onClick={() => onNavigate('product', { productId: product.id })}>
          {product.name}
        </h3>
        <div className="flex items-center gap-1.5">
          <StarRating rating={product.rating} size={12} />
          <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold text-primary">{formatPrice(product.price)}</span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-muted-foreground line-through">{formatPrice(product.oldPrice)}</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5 pt-1">
          <Button size="sm" className="w-full text-xs h-8" onClick={() => onAddToCart({
            productId: product.id, name: product.name, price: product.price, image: mainImage
          })}>
            <ShoppingCart size={14} className="mr-1" /> Ajouter au panier
          </Button>
          <a href={`${WHATSAPP_LINK}?text=${encodeURIComponent(`Bonjour, je suis intéressé(e) par : ${product.name} à ${formatPrice(product.price)}`)}`}
            target="_blank" rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-1 text-xs h-7 rounded-md bg-green-600 hover:bg-green-700 text-white transition-colors">
            <MessageCircle size={13} /> Commander sur WhatsApp
          </a>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Navbar ───────────────────────────────────────────────────────
function Navbar() {
  const { navigate, cart, user, logout, getCartCount } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const cartCount = getCartCount()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate('catalog', { category: searchQuery.trim() })
      setSearchQuery('')
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <button onClick={() => navigate('home')} className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Store size={20} className="text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <span className="font-bold text-primary text-lg leading-tight block">Leonson Kpodar</span>
            <span className="text-[10px] text-muted-foreground leading-tight">Électronique & Électroménager</span>
          </div>
        </button>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit..." className="pl-9 h-9 text-sm" />
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 ml-auto">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={handleSearch as unknown as () => void}>
            <Search size={20} />
          </Button>
          <button onClick={() => navigate('cart')} className="relative p-2 hover:bg-muted rounded-full transition-colors">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-accent-orange text-white text-[10px]">
                {cartCount}
              </Badge>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-1">
              {user.role === 'admin' && (
                <Button variant="ghost" size="sm" className="hidden sm:flex text-xs" onClick={() => navigate('admin')}>
                  <Settings size={14} className="mr-1" /> Admin
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => navigate('profile')} className="text-xs">
                <UserIcon size={14} className="mr-1" /> {user.name.split(' ')[0]}
              </Button>
              <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground">
                <LogOut size={16} />
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => navigate('login')} className="text-xs">
              <UserIcon size={14} className="mr-1" /> Connexion
            </Button>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden"><Menu size={20} /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetTitle className="text-primary font-bold text-lg">Leonson Kpodar</SheetTitle>
              <nav className="mt-6 space-y-1">
                <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false) }} className="mb-4">
                  <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Rechercher..." className="h-9 text-sm" />
                </form>
                {[
                  { label: 'Accueil', icon: Home, view: 'home' as ViewType },
                  { label: 'Catalogue', icon: Package, view: 'catalog' as ViewType },
                  { label: 'Mon Panier', icon: ShoppingCart, view: 'cart' as ViewType },
                  { label: 'Mon Profil', icon: UserIcon, view: user ? 'profile' as ViewType : 'login' as ViewType },
                ].map(item => (
                  <button key={item.view} onClick={() => { navigate(item.view); setMobileMenuOpen(false) }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors">
                    <item.icon size={18} /> {item.label}
                  </button>
                ))}
                {user?.role === 'admin' && (
                  <>
                    <Separator className="my-2" />
                    <p className="px-3 text-xs text-muted-foreground font-semibold uppercase">Administration</p>
                    {[
                      { label: 'Tableau de bord', icon: BarChart3, view: 'admin' as ViewType },
                      { label: 'Produits', icon: Package, view: 'admin-products' as ViewType },
                      { label: 'Commandes', icon: ShoppingCart, view: 'admin-orders' as ViewType },
                      { label: 'Clients', icon: Users, view: 'admin-customers' as ViewType },
                    ].map(item => (
                      <button key={item.view} onClick={() => { navigate(item.view); setMobileMenuOpen(false) }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors">
                        <item.icon size={18} /> {item.label}
                      </button>
                    ))}
                  </>
                )}
              </nav>
              <div className="absolute bottom-6 left-4 right-4">
                <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700 transition-colors">
                  <MessageCircle size={16} /> Contacter sur WhatsApp
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

// ─── Footer ───────────────────────────────────────────────────────
function Footer() {
  const { navigate } = useStore()
  return (
    <footer className="bg-primary text-primary-foreground mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Store size={22} />
              <span className="font-bold text-lg">Leonson Kpodar</span>
            </div>
            <p className="text-sm text-primary-foreground/80 leading-relaxed">
              Votre boutique de confiance pour l&apos;électronique et l&apos;électroménager au Togo. Paiement à la livraison sur tout le territoire.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Navigation</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              {[
                { label: 'Accueil', view: 'home' as ViewType },
                { label: 'Catalogue', view: 'catalog' as ViewType },
                { label: 'Mon Panier', view: 'cart' as ViewType },
              ].map(item => (
                <li key={item.view}>
                  <button onClick={() => navigate(item.view)} className="hover:text-white transition-colors">{item.label}</button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li className="flex items-center gap-2"><Phone size={14} /> +228 70 31 31 79</li>
              <li className="flex items-center gap-2"><MapPin size={14} /> Lomé, Togo</li>
              <li className="flex items-center gap-2"><MessageCircle size={14} /> WhatsApp disponible</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Nos Garanties</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li className="flex items-center gap-2"><Truck size={14} /> Livraison partout au Togo</li>
              <li className="flex items-center gap-2"><CreditCard size={14} /> Paiement à la livraison</li>
              <li className="flex items-center gap-2"><ShieldCheck size={14} /> Produits authentiques</li>
              <li className="flex items-center gap-2"><RefreshCw size={14} /> Retour sous 7 jours</li>
            </ul>
          </div>
        </div>
        <Separator className="my-6 bg-primary-foreground/20" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-primary-foreground/70">
          <p>&copy; {new Date().getFullYear()} Leonson Kpodar. Tous droits réservés.</p>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors">
            <MessageCircle size={14} /> Contactez-nous sur WhatsApp
          </a>
        </div>
      </div>
    </footer>
  )
}

// ─── WhatsApp Floating Button ─────────────────────────────────────
function WhatsAppFloat() {
  return (
    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" aria-label="Contactez-nous sur WhatsApp"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center shadow-lg whatsapp-pulse transition-colors">
      <MessageCircle size={28} className="text-white" />
    </a>
  )
}

// ─── HOME VIEW ────────────────────────────────────────────────────
function HomeView() {
  const { navigate, addToCart } = useStore()
  const { toast } = useToast()
  const isMobile = useIsMobile()
  const [categories, setCategories] = useState<Category[]>([])
  const [popularProducts, setPopularProducts] = useState<Product[]>([])
  const [promoProducts, setPromoProducts] = useState<Product[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true
    const fetchData = async () => {
      try {
        const [catRes, popRes, promoRes, newRes, faqRes] = await Promise.all([
          fetch('/api/categories'), fetch('/api/products?filter=popular'),
          fetch('/api/products?filter=promo'), fetch('/api/products?filter=new'),
          fetch('/api/faq')
        ])
        const catData = await catRes.json()
        const popData = await popRes.json()
        const promoData = await promoRes.json()
        const newData = await newRes.json()
        const faqData = await faqRes.json()
        setCategories(catData.categories || [])
        setPopularProducts((popData.products || []).slice(0, 8))
        setPromoProducts((promoData.products || []).slice(0, 4))
        setNewProducts((newData.products || []).slice(0, 4))
        setFaqs(faqData.faqs || [])
      } catch {
        // silently handle
      }
    }
    fetchData()
  }, [])

  const handleAddToCart = (item: Omit<CartItem, 'quantity'>) => {
    addToCart(item)
    toast({ title: 'Ajouté au panier', description: `${item.name} a été ajouté à votre panier.` })
  }

  const categoryIcons: Record<string, React.ElementType> = {
    Smartphone, Tablette: Smartphone, Ordinateurs: Laptop, Téléviseurs: Tv,
    Réfrigérateurs: Package, Congélateurs: Package, Climatiseurs: Wind,
    'Machines à laver': RefreshCw, Cuisinières: Flame, 'Petits appareils': Zap,
    Accessoires: Cable
  }

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Carousel */}
      <section className="relative">
        <Carousel className="w-full" opts={{ loop: true }}>
          <CarouselContent>
            <CarouselItem>
              <div className="hero-gradient h-48 sm:h-64 md:h-80 rounded-xl mx-4 flex items-center px-6 sm:px-12 md:px-16">
                <div className="text-white max-w-lg animate-fade-in-up">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3">Électronique & Électroménager</h1>
                  <p className="text-sm sm:text-base text-white/90 mb-4 sm:mb-6">Les meilleurs produits aux meilleurs prix. Paiement à la livraison partout au Togo.</p>
                  <Button onClick={() => navigate('catalog')} className="bg-accent-orange hover:bg-accent-orange/90 text-white font-semibold">
                    Voir le catalogue <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </div>
            </CarouselItem>
            <CarouselItem>
              <div className="hero-gradient h-48 sm:h-64 md:h-80 rounded-xl mx-4 flex items-center px-6 sm:px-12 md:px-16">
                <div className="text-white max-w-lg animate-fade-in-up">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3">Promotions en cours !</h1>
                  <p className="text-sm sm:text-base text-white/90 mb-4 sm:mb-6">Jusqu&apos;à -30% sur une sélection de produits. Ne manquez pas ces offres exceptionnelles !</p>
                  <Button onClick={() => navigate('catalog')} className="bg-accent-orange hover:bg-accent-orange/90 text-white font-semibold">
                    Voir les promos <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </div>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious className="left-6 hidden sm:flex" />
          <CarouselNext className="right-6 hidden sm:flex" />
        </Carousel>
      </section>

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Truck, title: 'Livraison', desc: 'Partout au Togo' },
            { icon: CreditCard, title: 'Paiement', desc: 'À la livraison' },
            { icon: ShieldCheck, title: 'Authenticité', desc: 'Produits certifiés' },
            { icon: HelpCircle, title: 'Support', desc: 'WhatsApp 7j/7' },
          ].map((badge, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <badge.icon size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">{badge.title}</p>
                <p className="text-xs text-muted-foreground">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold">Nos Catégories</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('catalog')} className="text-primary">
              Tout voir <ChevronRight size={14} />
            </Button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {categories.map(cat => {
              const IconComp = categoryIcons[cat.name] || Package
              return (
                <button key={cat.id} onClick={() => navigate('catalog', { category: cat.slug })}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted/40 border hover:border-primary/30 hover:bg-primary/5 transition-all group">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <IconComp size={22} className="text-primary" />
                  </div>
                  <span className="text-xs font-medium text-center line-clamp-1">{cat.name}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Popular Products */}
      {popularProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold">Produits Populaires</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('catalog')} className="text-primary">
              Tout voir <ChevronRight size={14} />
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {popularProducts.map(p => (
              <ProductCard key={p.id} product={p} onNavigate={navigate} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* Promotions */}
      {promoProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-4">
            <Badge className="bg-accent-orange text-white text-sm px-3 py-1">PROMOTIONS</Badge>
            <h2 className="text-xl sm:text-2xl font-bold">Offres Spéciales</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {promoProducts.map(p => (
              <ProductCard key={p.id} product={p} onNavigate={navigate} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-4">
            <Badge className="bg-green-600 text-white text-sm px-3 py-1">NOUVEAUTÉS</Badge>
            <h2 className="text-xl sm:text-2xl font-bold">Derniers Arrivages</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {newProducts.map(p => (
              <ProductCard key={p.id} product={p} onNavigate={navigate} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* Trust Stats */}
      <section className="bg-primary text-primary-foreground py-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '500+', label: 'Produits disponibles' },
            { value: '2000+', label: 'Clients satisfaits' },
            { value: '100%', label: 'Paiement à la livraison' },
            { value: '24h', label: 'Livraison à Lomé' },
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-3xl sm:text-4xl font-bold text-accent-orange">{stat.value}</p>
              <p className="text-sm text-primary-foreground/80 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How to Order */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-8">Comment Commander ?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: '1', icon: Search, title: 'Choisissez', desc: 'Parcourez notre catalogue et sélectionnez vos produits' },
            { step: '2', icon: ShoppingCart, title: 'Commandez', desc: 'Ajoutez au panier et passez votre commande en ligne ou via WhatsApp' },
            { step: '3', icon: Truck, title: 'Recevez', desc: 'Payez à la livraison devant votre porte. C\'est aussi simple que ça !' },
          ].map((item, i) => (
            <div key={i} className="text-center p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                {item.step}
              </div>
              <item.icon size={28} className="mx-auto mb-3 text-primary" />
              <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="max-w-3xl mx-auto px-4">
          <h2 className="text-xl sm:text-2xl font-bold text-center mb-6">Questions Fréquentes</h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map(faq => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger className="text-sm text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-primary rounded-2xl p-8 sm:p-12 text-center text-primary-foreground">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Prêt à commander ?</h2>
          <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
            Découvrez nos produits et commandez dès maintenant. Paiement à la livraison uniquement.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => navigate('catalog')} size="lg" className="bg-accent-orange hover:bg-accent-orange/90 text-white font-semibold">
              Voir le catalogue
            </Button>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                <MessageCircle size={18} className="mr-2" /> WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

// ─── CATALOG VIEW ─────────────────────────────────────────────────
function CatalogView() {
  const { navigate, catalogCategory, addToCart } = useStore()
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>(catalogCategory || '')
  const [sortBy, setSortBy] = useState('newest')
  const [filterBy, setFilterBy] = useState('all')
  const [searchQ, setSearchQ] = useState(catalogCategory && !categories.find(c => c.slug === catalogCategory) ? catalogCategory : '')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const fetchKeyRef = useRef('')
  const catFetchedRef = useRef(false)

  useEffect(() => {
    if (!catFetchedRef.current) {
      catFetchedRef.current = true
      fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.categories || [])).catch(() => {})
    }
  }, [])

  useEffect(() => {
    const key = `${selectedCategory}-${sortBy}-${filterBy}-${searchQ}-${minPrice}-${maxPrice}`
    if (fetchKeyRef.current === key) return
    fetchKeyRef.current = key
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category', selectedCategory)
    if (sortBy) params.set('sort', sortBy)
    if (filterBy && filterBy !== 'all') params.set('filter', filterBy)
    if (searchQ) params.set('search', searchQ)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)

    fetch(`/api/products?${params.toString()}`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setLoading(false) })
      .catch(() => { setProducts([]); setLoading(false) })
  }, [selectedCategory, sortBy, filterBy, searchQ, minPrice, maxPrice])

  const handleAddToCart = (item: Omit<CartItem, 'quantity'>) => {
    addToCart(item)
    toast({ title: 'Ajouté au panier', description: `${item.name} a été ajouté.` })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Catalogue</h1>
        <Button variant="outline" size="sm" className="md:hidden" onClick={() => setShowFilters(!showFilters)}>
          Filtres
        </Button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-56 shrink-0 space-y-4`}>
          <Card>
            <CardContent className="p-4 space-y-4">
              <div>
                <Label className="text-sm font-semibold mb-2 block">Rechercher</Label>
                <Input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Rechercher..." className="h-8 text-sm" />
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">Catégorie</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Toutes" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {categories.map(c => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">Filtrer par</Label>
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="popular">Populaires</SelectItem>
                    <SelectItem value="new">Nouveautés</SelectItem>
                    <SelectItem value="promo">Promotions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">Prix (FCFA)</Label>
                <div className="flex gap-2">
                  <Input value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Min" className="h-8 text-sm" />
                  <Input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Max" className="h-8 text-sm" />
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => {
                setSelectedCategory(''); setFilterBy('all'); setMinPrice(''); setMaxPrice(''); setSearchQ('')
              }}>
                Réinitialiser les filtres
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">{products.length} produit(s) trouvé(s)</p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Plus récents</SelectItem>
                <SelectItem value="price_asc">Prix croissant</SelectItem>
                <SelectItem value="price_desc">Prix décroissant</SelectItem>
                <SelectItem value="popular">Populaires</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-square rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <Package size={48} className="mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-lg font-semibold">Aucun produit trouvé</p>
              <p className="text-sm text-muted-foreground mt-1">Essayez de modifier vos filtres</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {products.map(p => (
                <ProductCard key={p.id} product={p} onNavigate={navigate} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── PRODUCT DETAIL VIEW ──────────────────────────────────────────
function ProductDetailView() {
  const { selectedProductId, navigate, addToCart } = useStore()
  const { toast } = useToast()
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const fetchedRef = useRef('')

  useEffect(() => {
    if (!selectedProductId) return
    if (fetchedRef.current === selectedProductId) return
    fetchedRef.current = selectedProductId
    fetch(`/api/products/${selectedProductId}`)
      .then(r => r.json())
      .then(d => { setProduct(d.product || null); setLoading(false) })
      .catch(() => { setProduct(null); setLoading(false) })
  }, [selectedProductId])

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 text-center"><div className="animate-pulse h-96 bg-muted rounded-xl max-w-3xl mx-auto" /></div>
  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-12 text-center">
      <AlertCircle size={48} className="mx-auto text-muted-foreground/40 mb-4" />
      <p className="text-lg font-semibold">Produit non trouvé</p>
      <Button onClick={() => navigate('catalog')} className="mt-4">Voir le catalogue</Button>
    </div>
  )

  const mainImage = product.images?.split(',')[0] || '/images/placeholder.png'
  const discount = product.oldPrice ? getDiscountPercent(product.price, product.oldPrice) : 0
  const specs = product.specs ? product.specs.split('|').filter(Boolean) : []

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <button onClick={() => navigate('home')} className="hover:text-primary">Accueil</button>
        <ChevronRight size={14} />
        <button onClick={() => navigate('catalog', { category: product.categorySlug })} className="hover:text-primary">{product.category}</button>
        <ChevronRight size={14} />
        <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
        {/* Image */}
        <div className="relative aspect-square rounded-xl overflow-hidden bg-muted/30 border">
          <Image src={mainImage} alt={product.name} fill className="object-contain p-4" sizes="(max-width: 768px) 100vw, 50vw" />
          <div className="absolute top-4 left-4 flex flex-col gap-1">
            {product.isNew && <Badge className="bg-green-600 text-white">NOUVEAU</Badge>}
            {discount > 0 && <Badge className="bg-accent-orange text-white promo-badge-shine">-{discount}%</Badge>}
            {product.isPopular && <Badge className="bg-primary text-primary-foreground">TOP</Badge>}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold">{product.name}</h1>
          <div className="flex items-center gap-2">
            <StarRating rating={product.rating} size={18} />
            <span className="text-sm text-muted-foreground">({product.reviewCount} avis)</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">{formatPrice(product.price)}</span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.oldPrice)}</span>
            )}
            {discount > 0 && <Badge className="bg-accent-orange text-white">Économisez {formatPrice(product.oldPrice! - product.price)}</Badge>}
          </div>
          <Separator />
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Stock */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
                <CheckCircle size={12} className="mr-1" /> En stock ({product.stock} disponibles)
              </Badge>
            ) : (
              <Badge variant="outline" className="text-red-700 border-red-300 bg-red-50">
                <XCircle size={12} className="mr-1" /> Rupture de stock
              </Badge>
            )}
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center border rounded-lg">
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                <Minus size={14} />
              </Button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}>
                <Plus size={14} />
              </Button>
            </div>
            <Button className="flex-1 h-10" onClick={() => {
              for (let i = 0; i < quantity; i++) {
                addToCart({ productId: product.id, name: product.name, price: product.price, image: mainImage })
              }
              toast({ title: 'Ajouté au panier', description: `${quantity}x ${product.name} ajouté(s).` })
            }} disabled={product.stock === 0}>
              <ShoppingCart size={16} className="mr-2" /> Ajouter au panier
            </Button>
          </div>
          <a href={`${WHATSAPP_LINK}?text=${encodeURIComponent(`Bonjour, je suis intéressé(e) par : ${product.name} à ${formatPrice(product.price)} (x${quantity})`)}`}
            target="_blank" rel="noopener noreferrer" className="block">
            <Button className="w-full h-10 bg-green-600 hover:bg-green-700 text-white">
              <MessageCircle size={16} className="mr-2" /> Commander sur WhatsApp
            </Button>
          </a>

          {/* Specs */}
          {specs.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Caractéristiques</h3>
                <div className="rounded-lg border overflow-hidden">
                  {specs.map((spec, i) => {
                    const [key, ...valueParts] = spec.split(':')
                    const value = valueParts.join(':').trim()
                    return (
                      <div key={i} className={`flex text-sm ${i % 2 === 0 ? 'bg-muted/30' : ''}`}>
                        <span className="w-1/3 px-3 py-2 font-medium text-muted-foreground">{key?.trim()}</span>
                        <span className="w-2/3 px-3 py-2">{value}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── CART VIEW ────────────────────────────────────────────────────
function CartView() {
  const { navigate, cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useStore()
  const total = getCartTotal()

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingCart size={64} className="mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Votre panier est vide</h2>
        <p className="text-muted-foreground mb-6">Découvrez nos produits et ajoutez vos favoris !</p>
        <Button onClick={() => navigate('catalog')} className="bg-primary">
          <Package size={16} className="mr-2" /> Voir le catalogue
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Mon Panier ({cart.length} article{cart.length > 1 ? 's' : ''})</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {cart.map(item => (
            <Card key={item.productId} className="overflow-hidden">
              <CardContent className="p-4 flex gap-4">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted/30 shrink-0 relative">
                  <Image src={item.image || '/images/placeholder.png'} alt={item.name} fill className="object-contain p-1" sizes="80px" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm line-clamp-1">{item.name}</h3>
                  <p className="text-primary font-bold text-sm mt-1">{formatPrice(item.price)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center border rounded-md">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                        <Minus size={12} />
                      </Button>
                      <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                        <Plus size={12} />
                      </Button>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive shrink-0" onClick={() => removeFromCart(item.productId)}>
                  <Trash2 size={16} />
                </Button>
              </CardContent>
            </Card>
          ))}
          <Button variant="outline" size="sm" onClick={clearCart} className="text-destructive">
            <Trash2 size={14} className="mr-1" /> Vider le panier
          </Button>
        </div>
        <Card className="h-fit sticky top-20">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-bold text-lg">Résumé</h3>
            <Separator />
            <div className="space-y-2 text-sm">
              {cart.map(item => (
                <div key={item.productId} className="flex justify-between">
                  <span className="text-muted-foreground line-clamp-1 mr-2">{item.name} x{item.quantity}</span>
                  <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">{formatPrice(total)}</span>
            </div>
            <Button className="w-full bg-accent-orange hover:bg-accent-orange/90 text-white font-semibold" onClick={() => navigate('checkout')}>
              Passer la commande
            </Button>
            <Button variant="outline" className="w-full" onClick={() => navigate('catalog')}>
              Continuer les achats
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── CHECKOUT VIEW ────────────────────────────────────────────────
function CheckoutView() {
  const { navigate, cart, getCartTotal, user, clearCart } = useStore()
  const { toast } = useToast()
  const total = getCartTotal()
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    quartier: user?.quartier || '', ville: user?.ville || 'Lomé',
    adresse: user?.adresse || ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.quartier || !form.ville || !form.adresse) {
      toast({ title: 'Erreur', description: 'Tous les champs sont requis.', variant: 'destructive' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || null,
          userName: form.name, userPhone: form.phone,
          quartier: form.quartier, ville: form.ville, adresse: form.adresse,
          items: cart.map(i => ({ productId: i.productId, quantity: i.quantity }))
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      clearCart()
      navigate('order-success')
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : 'Erreur lors de la commande', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingCart size={48} className="mx-auto text-muted-foreground/40 mb-4" />
        <p className="text-lg font-semibold">Votre panier est vide</p>
        <Button onClick={() => navigate('catalog')} className="mt-4">Voir le catalogue</Button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <button onClick={() => navigate('cart')} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft size={14} /> Retour au panier
      </button>
      <h1 className="text-2xl font-bold mb-6">Passer la commande</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold">Informations de livraison</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><Label>Nom complet *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Votre nom" required /></div>
                <div><Label>Téléphone *</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+228 9X XX XX XX" required /></div>
                <div><Label>Quartier *</Label><Input value={form.quartier} onChange={e => setForm({ ...form, quartier: e.target.value })} placeholder="Votre quartier" required /></div>
                <div><Label>Ville *</Label><Input value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })} placeholder="Lomé" required /></div>
              </div>
              <div><Label>Adresse complète *</Label><Input value={form.adresse} onChange={e => setForm({ ...form, adresse: e.target.value })} placeholder="Adresse de livraison détaillée" required /></div>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 flex items-center gap-3">
              <CreditCard size={20} className="text-green-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-green-800">Paiement à la livraison</p>
                <p className="text-xs text-green-700">Vous payez en espèces à la réception de votre commande.</p>
              </div>
            </CardContent>
          </Card>
          <Button type="submit" className="w-full h-12 bg-accent-orange hover:bg-accent-orange/90 text-white font-bold text-base" disabled={loading}>
            {loading ? <RefreshCw size={18} className="animate-spin mr-2" /> : <CheckCircle size={18} className="mr-2" />}
            Confirmer la commande - {formatPrice(total)}
          </Button>
        </form>
        <Card className="h-fit sticky top-20">
          <CardContent className="p-6 space-y-3">
            <h3 className="font-bold">Résumé de commande</h3>
            <Separator />
            <div className="space-y-2 text-sm max-h-64 overflow-y-auto custom-scrollbar">
              {cart.map(item => (
                <div key={item.productId} className="flex justify-between gap-2">
                  <span className="text-muted-foreground line-clamp-1">{item.name} x{item.quantity}</span>
                  <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(total)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── ORDER SUCCESS VIEW ───────────────────────────────────────────
function OrderSuccessView() {
  const { navigate } = useStore()
  const whatsappLink = `${WHATSAPP_LINK}?text=${encodeURIComponent('Bonjour Leonson Kpodar,\n\nJe viens de passer une commande sur votre site. Je souhaite confirmer ma commande.\n\nMerci.')}`

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-green-600" />
      </div>
      <h1 className="text-2xl font-bold mb-2">Commande confirmée !</h1>
      <p className="text-muted-foreground mb-6">
        Votre commande a été enregistrée avec succès. Vous serez contacté par téléphone pour confirmer la livraison.
      </p>
      <Card className="mb-6">
        <CardContent className="p-4 text-left space-y-2 text-sm">
          <div className="flex items-center gap-2"><Truck size={16} className="text-primary" /> <span>Livraison à votre adresse</span></div>
          <div className="flex items-center gap-2"><CreditCard size={16} className="text-primary" /> <span>Paiement à la livraison en espèces</span></div>
          <div className="flex items-center gap-2"><Phone size={16} className="text-primary" /> <span>Vous serez appelé avant livraison</span></div>
        </CardContent>
      </Card>
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block mb-3">
        <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
          <MessageCircle size={16} className="mr-2" /> Confirmer sur WhatsApp
        </Button>
      </a>
      <Button variant="outline" className="w-full" onClick={() => navigate('home')}>
        <Home size={16} className="mr-2" /> Retour à l&apos;accueil
      </Button>
    </div>
  )
}

// ─── LOGIN VIEW ───────────────────────────────────────────────────
function LoginView() {
  const { navigate, setUser } = useStore()
  const { toast } = useToast()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur de connexion')
      setUser(data.user, data.token)
      toast({ title: 'Connexion réussie', description: `Bienvenue, ${data.user.name} !` })
      navigate('home')
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : 'Erreur', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <UserIcon size={28} className="text-primary" />
            </div>
            <h1 className="text-2xl font-bold">Connexion</h1>
            <p className="text-sm text-muted-foreground mt-1">Accédez à votre compte</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Téléphone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Numéro de téléphone" required />
            </div>
            <div>
              <Label>Mot de passe</Label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <RefreshCw size={16} className="animate-spin mr-2" /> : null} Se connecter
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Pas encore de compte ?{' '}
            <button onClick={() => navigate('register')} className="text-primary font-semibold hover:underline">Créer un compte</button>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── REGISTER VIEW ────────────────────────────────────────────────
function RegisterView() {
  const { navigate, setUser } = useStore()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast({ title: 'Erreur', description: 'Les mots de passe ne correspondent pas.', variant: 'destructive' })
      return
    }
    if (password.length < 6) {
      toast({ title: 'Erreur', description: 'Le mot de passe doit contenir au moins 6 caractères.', variant: 'destructive' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setUser(data.user)
      toast({ title: 'Inscription réussie', description: 'Bienvenue !' })
      navigate('home')
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : 'Erreur', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <UserIcon size={28} className="text-primary" />
            </div>
            <h1 className="text-2xl font-bold">Créer un compte</h1>
            <p className="text-sm text-muted-foreground mt-1">Rejoignez Leonson Kpodar</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Nom complet</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Votre nom" required /></div>
            <div><Label>Téléphone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Numéro de téléphone" required /></div>
            <div><Label>Mot de passe</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="6 caractères minimum" required /></div>
            <div><Label>Confirmer le mot de passe</Label><Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirmer" required /></div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <RefreshCw size={16} className="animate-spin mr-2" /> : null} Créer mon compte
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Déjà inscrit ?{' '}
            <button onClick={() => navigate('login')} className="text-primary font-semibold hover:underline">Se connecter</button>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── PROFILE VIEW ─────────────────────────────────────────────────
function ProfileView() {
  const { user, setUser, navigate, logout } = useStore()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '',
    quartier: user?.quartier || '', ville: user?.ville || '',
    adresse: user?.adresse || ''
  })
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const ordersFetchedRef = useRef(false)

  useEffect(() => {
    if (!user) { navigate('login'); return }
    if (ordersFetchedRef.current) return
    ordersFetchedRef.current = true
    setLoadingOrders(true)
    fetch(`/api/orders?userId=${user.id}`)
      .then(r => r.json())
      .then(d => { setOrders(d.orders || []); setLoadingOrders(false) })
      .catch(() => { setLoadingOrders(false) })
  }, [user, navigate])

  const handleSaveProfile = async () => {
    if (!user) return
    setSavingProfile(true)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, ...form })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setUser(data.user)
      setEditing(false)
      toast({ title: 'Profil mis à jour' })
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : 'Erreur', variant: 'destructive' })
    } finally {
      setSavingProfile(false)
    }
  }

  if (!user) return null

  const statusLabel: Record<string, { label: string; color: string }> = {
    en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
    confirmee: { label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
    en_preparation: { label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
    expediee: { label: 'Expédiée', color: 'bg-cyan-100 text-cyan-800' },
    livree: { label: 'Livrée', color: 'bg-green-100 text-green-800' },
    annulee: { label: 'Annulée', color: 'bg-red-100 text-red-800' },
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">Mon Profil</h1>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                {user.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.phone}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
                <Edit size={14} className="mr-1" /> {editing ? 'Annuler' : 'Modifier'}
              </Button>
              <Button variant="outline" size="sm" onClick={logout} className="text-destructive">
                <LogOut size={14} className="mr-1" /> Déconnexion
              </Button>
            </div>
          </div>

          {editing ? (
            <div className="space-y-3 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>Nom</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label>Email</Label><Input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div><Label>Quartier</Label><Input value={form.quartier} onChange={e => setForm({ ...form, quartier: e.target.value })} /></div>
                <div><Label>Ville</Label><Input value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })} /></div>
              </div>
              <div><Label>Adresse</Label><Input value={form.adresse} onChange={e => setForm({ ...form, adresse: e.target.value })} /></div>
              <Button onClick={handleSaveProfile} disabled={savingProfile}>
                {savingProfile ? <RefreshCw size={14} className="animate-spin mr-1" /> : <CheckCircle size={14} className="mr-1" />}
                Enregistrer
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 text-sm mt-4">
              <div><span className="text-muted-foreground">Email :</span> <span className="font-medium">{user.email || '-'}</span></div>
              <div><span className="text-muted-foreground">Quartier :</span> <span className="font-medium">{user.quartier || '-'}</span></div>
              <div><span className="text-muted-foreground">Ville :</span> <span className="font-medium">{user.ville || '-'}</span></div>
              <div><span className="text-muted-foreground">Adresse :</span> <span className="font-medium">{user.adresse || '-'}</span></div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-bold text-lg mb-4">Historique des commandes</h2>
          {loadingOrders ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />)}</div>
          ) : orders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucune commande pour le moment.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
              {orders.map(order => {
                const st = statusLabel[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' }
                return (
                  <div key={order.id} className="border rounded-lg p-4 text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">Commande #{order.id.slice(-6)}</span>
                      <Badge className={`${st.color} text-xs`}>{st.label}</Badge>
                    </div>
                    <p className="text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                    <p className="font-bold text-primary mt-1">{formatPrice(order.total)}</p>
                    <p className="text-xs text-muted-foreground mt-1">{order.items.length} article(s)</p>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────
function AdminDashboard() {
  const { navigate } = useStore()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [topProducts, setTopProducts] = useState<TopSellingProduct[]>([])
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true
    fetch('/api/admin/dashboard')
      .then(r => r.json())
      .then(d => {
        setStats(d.stats || null)
        setRecentOrders(d.recentOrders || [])
        setTopProducts(d.topSellingProducts || [])
      })
      .catch(() => {})
  }, [])

  const statusLabel: Record<string, { label: string; color: string }> = {
    en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
    confirmee: { label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
    en_preparation: { label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
    expediee: { label: 'Expédiée', color: 'bg-cyan-100 text-cyan-800' },
    livree: { label: 'Livrée', color: 'bg-green-100 text-green-800' },
    annulee: { label: 'Annulée', color: 'bg-red-100 text-red-800' },
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Administration</h1>
      </div>

      {/* Admin Nav */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { label: 'Tableau de bord', view: 'admin' as ViewType, icon: BarChart3 },
          { label: 'Produits', view: 'admin-products' as ViewType, icon: Package },
          { label: 'Commandes', view: 'admin-orders' as ViewType, icon: ShoppingCart },
          { label: 'Clients', view: 'admin-customers' as ViewType, icon: Users },
        ].map(item => (
          <Button key={item.view} variant={item.view === 'admin' ? 'default' : 'outline'} size="sm"
            onClick={() => navigate(item.view)}>
            <item.icon size={14} className="mr-1" /> {item.label}
          </Button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Commandes', value: stats?.totalOrders ?? '-', icon: ShoppingCart, color: 'bg-blue-50 text-blue-700' },
          { label: 'Clients', value: stats?.totalCustomers ?? '-', icon: Users, color: 'bg-green-50 text-green-700' },
          { label: 'Revenus', value: stats ? formatPrice(stats.totalRevenue) : '-', icon: BarChart3, color: 'bg-orange-50 text-orange-700' },
          { label: 'Produits', value: stats?.productsCount ?? '-', icon: Package, color: 'bg-purple-50 text-purple-700' },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Commandes récentes</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
              {recentOrders.map(order => {
                const st = statusLabel[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' }
                return (
                  <div key={order.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                    <div>
                      <p className="font-medium">{order.userName}</p>
                      <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{formatPrice(order.total)}</p>
                      <Badge className={`${st.color} text-[10px]`}>{st.label}</Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Produits les plus vendus</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topProducts.map((tp, i) => (
                <div key={tp.productId} className="flex items-center gap-3 py-2 border-b last:border-0 text-sm">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium line-clamp-1">{tp.name}</p>
                    <p className="text-xs text-muted-foreground">{tp.totalQuantity} vendus</p>
                  </div>
                  <span className="font-bold text-primary">{formatPrice(tp.price)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── ADMIN PRODUCTS ───────────────────────────────────────────────
function AdminProducts() {
  const { navigate } = useStore()
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const fetchedRef = useRef(false)

  const emptyForm = { name: '', description: '', price: '', oldPrice: '', images: '', specs: '', stock: '10', category: '', categorySlug: '', isPopular: false, isNew: false, isPromo: false, rating: '4.5' }
  const [form, setForm] = useState(emptyForm)

  const fetchProducts = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([fetch('/api/products'), fetch('/api/categories')])
      const pData = await pRes.json()
      const cData = await cRes.json()
      setProducts(pData.products || [])
      setCategories(cData.categories || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true
    fetchProducts()
  }, [fetchProducts])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingId ? '/api/admin/products' : '/api/admin/products'
      const method = editingId ? 'PUT' : 'POST'
      const body: Record<string, unknown> = {
        ...form,
        price: parseInt(form.price),
        oldPrice: form.oldPrice ? parseInt(form.oldPrice) : null,
        stock: parseInt(form.stock),
        rating: parseFloat(form.rating),
      }
      if (editingId) body.id = editingId

      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast({ title: editingId ? 'Produit mis à jour' : 'Produit créé' })
      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
      fetchProducts()
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : 'Erreur', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce produit ?')) return
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erreur')
      toast({ title: 'Produit supprimé' })
      fetchProducts()
    } catch {
      toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' })
    }
  }

  const handleEdit = (p: Product) => {
    setEditingId(p.id)
    setForm({
      name: p.name, description: p.description, price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : '', images: p.images,
      specs: p.specs, stock: String(p.stock), category: p.category,
      categorySlug: p.categorySlug, isPopular: p.isPopular, isNew: p.isNew,
      isPromo: p.isPromo, rating: String(p.rating)
    })
    setShowForm(true)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion des Produits</h1>
        <Button onClick={() => { setEditingId(null); setForm(emptyForm); setShowForm(true) }}>
          <Plus size={16} className="mr-1" /> Ajouter
        </Button>
      </div>

      {/* Admin Nav */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { label: 'Tableau de bord', view: 'admin' as ViewType, icon: BarChart3 },
          { label: 'Produits', view: 'admin-products' as ViewType, icon: Package },
          { label: 'Commandes', view: 'admin-orders' as ViewType, icon: ShoppingCart },
          { label: 'Clients', view: 'admin-customers' as ViewType, icon: Users },
        ].map(item => (
          <Button key={item.view} variant={item.view === 'admin-products' ? 'default' : 'outline'} size="sm"
            onClick={() => navigate(item.view)}>
            <item.icon size={14} className="mr-1" /> {item.label}
          </Button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">{editingId ? 'Modifier le produit' : 'Nouveau produit'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>Nom *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div><Label>Prix (FCFA) *</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div><Label>Ancien prix</Label><Input type="number" value={form.oldPrice} onChange={e => setForm({ ...form, oldPrice: e.target.value })} /></div>
                <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></div>
                <div><Label>Catégorie *</Label>
                  <Select value={form.categorySlug} onValueChange={v => {
                    const cat = categories.find(c => c.slug === v)
                    setForm({ ...form, categorySlug: v, category: cat?.name || '' })
                  }}>
                    <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Note</Label><Input type="number" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></div>
              </div>
              <div><Label>Description *</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required /></div>
              <div><Label>Images (URLs séparées par virgule)</Label><Input value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} /></div>
              <div><Label>Spécifications (séparées par |)</Label><Input value={form.specs} onChange={e => setForm({ ...form, specs: e.target.value })} /></div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPopular} onChange={e => setForm({ ...form, isPopular: e.target.checked })} /> Populaire</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isNew} onChange={e => setForm({ ...form, isNew: e.target.checked })} /> Nouveau</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPromo} onChange={e => setForm({ ...form, isPromo: e.target.checked })} /> Promo</label>
              </div>
              <div className="flex gap-2">
                <Button type="submit">{editingId ? 'Mettre à jour' : 'Créer le produit'}</Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingId(null) }}>Annuler</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Products Table */}
      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-semibold">Produit</th>
                <th className="text-left p-3 font-semibold">Catégorie</th>
                <th className="text-left p-3 font-semibold">Prix</th>
                <th className="text-left p-3 font-semibold">Stock</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded bg-muted/50 shrink-0 relative">
                        <Image src={p.images?.split(',')[0] || ''} alt={p.name} fill className="object-contain p-0.5" sizes="32px" />
                      </div>
                      <div>
                        <p className="font-medium line-clamp-1">{p.name}</p>
                        <div className="flex gap-1">
                          {p.isNew && <Badge className="text-[9px] px-1 py-0 bg-green-100 text-green-800">Nouveau</Badge>}
                          {p.isPromo && <Badge className="text-[9px] px-1 py-0 bg-orange-100 text-orange-800">Promo</Badge>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.category}</td>
                  <td className="p-3 font-semibold">{formatPrice(p.price)}</td>
                  <td className="p-3"><Badge variant={p.stock > 5 ? 'outline' : 'destructive'} className="text-xs">{p.stock}</Badge></td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)}><Edit size={14} /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── ADMIN ORDERS ─────────────────────────────────────────────────
function AdminOrders() {
  const { navigate } = useStore()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const fetchedRef = useRef('')

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : ''
      const res = await fetch(`/api/admin/orders${params}`)
      const data = await res.json()
      setOrders(data.orders || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [statusFilter])

  useEffect(() => {
    const key = statusFilter
    if (fetchedRef.current === key) return
    fetchedRef.current = key
    fetchOrders()
  }, [statusFilter, fetchOrders])

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus })
      })
      if (!res.ok) throw new Error('Erreur')
      toast({ title: 'Statut mis à jour' })
      fetchedRef.current = ''
      fetchOrders()
    } catch {
      toast({ title: 'Erreur', description: 'Impossible de mettre à jour', variant: 'destructive' })
    }
  }

  const statusLabel: Record<string, { label: string; color: string }> = {
    en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
    confirmee: { label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
    en_preparation: { label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
    expediee: { label: 'Expédiée', color: 'bg-cyan-100 text-cyan-800' },
    livree: { label: 'Livrée', color: 'bg-green-100 text-green-800' },
    annulee: { label: 'Annulée', color: 'bg-red-100 text-red-800' },
  }

  const allStatuses = ['en_attente', 'confirmee', 'en_preparation', 'expediee', 'livree', 'annulee']

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion des Commandes</h1>
        <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
          <SelectTrigger className="w-44 h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {allStatuses.map(s => <SelectItem key={s} value={s}>{statusLabel[s]?.label || s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Admin Nav */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { label: 'Tableau de bord', view: 'admin' as ViewType, icon: BarChart3 },
          { label: 'Produits', view: 'admin-products' as ViewType, icon: Package },
          { label: 'Commandes', view: 'admin-orders' as ViewType, icon: ShoppingCart },
          { label: 'Clients', view: 'admin-customers' as ViewType, icon: Users },
        ].map(item => (
          <Button key={item.view} variant={item.view === 'admin-orders' ? 'default' : 'outline'} size="sm"
            onClick={() => navigate(item.view)}>
            <item.icon size={14} className="mr-1" /> {item.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted animate-pulse rounded" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16"><p className="text-muted-foreground">Aucune commande trouvée</p></div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-semibold">Commande</th>
                <th className="text-left p-3 font-semibold">Client</th>
                <th className="text-left p-3 font-semibold">Total</th>
                <th className="text-left p-3 font-semibold">Statut</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const st = statusLabel[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' }
                return (
                  <tr key={order.id} className="border-t hover:bg-muted/30">
                    <td className="p-3">
                      <p className="font-medium">#{order.id.slice(-6)}</p>
                      <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{order.userName}</p>
                      <p className="text-xs text-muted-foreground">{order.userPhone}</p>
                    </td>
                    <td className="p-3 font-bold text-primary">{formatPrice(order.total)}</td>
                    <td className="p-3"><Badge className={`${st.color} text-xs`}>{st.label}</Badge></td>
                    <td className="p-3">
                      <Select onValueChange={v => updateStatus(order.id, v)}>
                        <SelectTrigger className="h-7 w-32 text-xs"><SelectValue placeholder="Changer statut" /></SelectTrigger>
                        <SelectContent>
                          {allStatuses.map(s => <SelectItem key={s} value={s}>{statusLabel[s]?.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── ADMIN CUSTOMERS ──────────────────────────────────────────────
function AdminCustomers() {
  const { navigate } = useStore()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true
    fetch('/api/admin/customers')
      .then(r => r.json())
      .then(d => { setCustomers(d.customers || []); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestion des Clients</h1>

      {/* Admin Nav */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { label: 'Tableau de bord', view: 'admin' as ViewType, icon: BarChart3 },
          { label: 'Produits', view: 'admin-products' as ViewType, icon: Package },
          { label: 'Commandes', view: 'admin-orders' as ViewType, icon: ShoppingCart },
          { label: 'Clients', view: 'admin-customers' as ViewType, icon: Users },
        ].map(item => (
          <Button key={item.view} variant={item.view === 'admin-customers' ? 'default' : 'outline'} size="sm"
            onClick={() => navigate(item.view)}>
            <item.icon size={14} className="mr-1" /> {item.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
      ) : customers.length === 0 ? (
        <div className="text-center py-16"><p className="text-muted-foreground">Aucun client</p></div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-semibold">Client</th>
                <th className="text-left p-3 font-semibold">Téléphone</th>
                <th className="text-left p-3 font-semibold">Localisation</th>
                <th className="text-left p-3 font-semibold">Commandes</th>
                <th className="text-left p-3 font-semibold">Total dépensé</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id} className="border-t hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.email || '-'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{c.phone}</td>
                  <td className="p-3 text-muted-foreground">
                    {c.quartier && c.ville ? `${c.quartier}, ${c.ville}` : '-'}
                  </td>
                  <td className="p-3"><Badge variant="outline">{c.totalOrders}</Badge></td>
                  <td className="p-3 font-semibold text-primary">{formatPrice(c.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────
export default function Page() {
  const { currentView, user } = useStore()

  // Check admin access
  const adminViews: ViewType[] = ['admin', 'admin-products', 'admin-orders', 'admin-customers']
  const isAdminView = adminViews.includes(currentView)
  const isAdmin = user?.role === 'admin'

  const renderView = () => {
    if (isAdminView && !isAdmin) {
      return (
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <Shield size={48} className="mx-auto text-muted-foreground/40 mb-4" />
          <h2 className="text-xl font-bold mb-2">Accès non autorisé</h2>
          <p className="text-muted-foreground mb-4">Vous devez être administrateur pour accéder à cette page.</p>
          <Button onClick={() => useStore.getState().navigate('home')}>Retour à l&apos;accueil</Button>
        </div>
      )
    }

    switch (currentView) {
      case 'home': return <HomeView />
      case 'catalog': return <CatalogView />
      case 'product': return <ProductDetailView />
      case 'cart': return <CartView />
      case 'checkout': return <CheckoutView />
      case 'order-success': return <OrderSuccessView />
      case 'login': return <LoginView />
      case 'register': return <RegisterView />
      case 'profile': return <ProfileView />
      case 'admin': return <AdminDashboard />
      case 'admin-products': return <AdminProducts />
      case 'admin-orders': return <AdminOrders />
      case 'admin-customers': return <AdminCustomers />
      default: return <HomeView />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        {renderView()}
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  )
}
