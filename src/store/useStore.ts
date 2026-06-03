import { create } from 'zustand'

export type ViewType = 
  | 'home' | 'catalog' | 'product' | 'cart' | 'checkout' 
  | 'login' | 'register' | 'profile' | 'order-success'
  | 'admin' | 'admin-products' | 'admin-orders' | 'admin-customers'

export interface CartItem {
  productId: string
  name: string
  price: number
  image: string
  quantity: number
}

export interface User {
  id: string
  name: string
  phone: string
  email?: string | null
  quartier?: string | null
  ville?: string | null
  adresse?: string | null
  role: string
}

interface StoreState {
  // Navigation
  currentView: ViewType
  selectedProductId: string | null
  catalogCategory: string | null
  
  // Cart
  cart: CartItem[]
  
  // Auth
  user: User | null
  token: string | null
  
  // Actions
  navigate: (view: ViewType, data?: { productId?: string; category?: string }) => void
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getCartTotal: () => number
  getCartCount: () => number
  setUser: (user: User | null, token?: string | null) => void
  logout: () => void
}

export const useStore = create<StoreState>((set, get) => ({
  // Navigation
  currentView: 'home',
  selectedProductId: null,
  catalogCategory: null,
  
  // Cart
  cart: typeof window !== 'undefined' 
    ? JSON.parse(localStorage.getItem('lk_cart') || '[]') 
    : [],
  
  // Auth
  user: typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('lk_user') || 'null')
    : null,
  token: typeof window !== 'undefined'
    ? localStorage.getItem('lk_token')
    : null,

  // Navigation
  navigate: (view, data) => {
    set({ 
      currentView: view,
      selectedProductId: data?.productId || null,
      catalogCategory: data?.category || null,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  },

  // Cart
  addToCart: (item) => {
    const cart = get().cart
    const existing = cart.find(c => c.productId === item.productId)
    let newCart: CartItem[]
    
    if (existing) {
      newCart = cart.map(c => 
        c.productId === item.productId 
          ? { ...c, quantity: c.quantity + 1 } 
          : c
      )
    } else {
      newCart = [...cart, { ...item, quantity: 1 }]
    }
    
    set({ cart: newCart })
    localStorage.setItem('lk_cart', JSON.stringify(newCart))
  },

  removeFromCart: (productId) => {
    const newCart = get().cart.filter(c => c.productId !== productId)
    set({ cart: newCart })
    localStorage.setItem('lk_cart', JSON.stringify(newCart))
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId)
      return
    }
    const newCart = get().cart.map(c => 
      c.productId === productId ? { ...c, quantity } : c
    )
    set({ cart: newCart })
    localStorage.setItem('lk_cart', JSON.stringify(newCart))
  },

  clearCart: () => {
    set({ cart: [] })
    localStorage.setItem('lk_cart', '[]')
  },

  getCartTotal: () => {
    return get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  },

  getCartCount: () => {
    return get().cart.reduce((sum, item) => sum + item.quantity, 0)
  },

  // Auth
  setUser: (user, token) => {
    set({ user, token: token || null })
    if (user) {
      localStorage.setItem('lk_user', JSON.stringify(user))
      if (token) localStorage.setItem('lk_token', token)
    } else {
      localStorage.removeItem('lk_user')
      localStorage.removeItem('lk_token')
    }
  },

  logout: () => {
    set({ user: null, token: null, currentView: 'home' })
    localStorage.removeItem('lk_user')
    localStorage.removeItem('lk_token')
  },
}))
