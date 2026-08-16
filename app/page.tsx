"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart, SlidersHorizontal, Star, Trash2, X, User, LogOut, Package } from "lucide-react"
import { PRODUCTS, type Product, FALLBACK_IMG } from "@/app/data/products"
import { CART_KEY } from "@/app/data/constants"
import { useAuth } from "@/app/contexts/AuthContext"
import Image from "next/image"
import Link from "next/link"

interface CartItem extends Product {
  quantity: number;
}

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const saved = localStorage.getItem(CART_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function ProductImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [currentSrc, setCurrentSrc] = React.useState(src)
  const [hasErrored, setHasErrored] = React.useState(false)

  return (
    <Image
      src={currentSrc}
      alt={alt}
      fill
      className={className}
      onError={() => {
        if (!hasErrored) {
          setHasErrored(true)
          setCurrentSrc(FALLBACK_IMG)
        }
      }}
    />
  )
}

function CartButton({ totalItems, onClick }: { totalItems: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="relative p-2 font-bold flex items-center gap-1.5 hover:bg-white/10 rounded-md" suppressHydrationWarning>
      <ShoppingCart className="h-5 w-5" />
      <span suppressHydrationWarning>({totalItems})</span>
    </button>
  )
}

export default function ShopeeStorefront() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [cart, setCart] = React.useState<CartItem[]>(loadCart)
  const [isCartOpen, setIsCartOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [categories, setCategories] = React.useState<string[]>([])
  const [showAccountMenu, setShowAccountMenu] = React.useState(false)
  const [isHydrated, setIsHydrated] = React.useState(false)

  React.useEffect(() => {
    setIsHydrated(true)
  }, [])

  React.useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  const addToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation()
    setCart((prev) => {
      const exist = prev.find((item) => item.id === product.id)
      if (exist) return prev.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const toggleCategory = (cat: string) => {
    setCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat])
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const filtered = PRODUCTS.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) && (categories.length === 0 || categories.includes(p.category)))

  const handleCheckout = () => {
    if (!user) {
      router.push("/login?redirect=/checkout")
      return
    }
    router.push("/checkout")
  }

  const handleLogout = () => {
    logout()
    setShowAccountMenu(false)
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased">
      <header className="sticky top-0 z-40 bg-[#ee4d2d] text-white shadow-md">
        <div className="mx-auto max-w-7xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="text-xl font-bold tracking-wider">Shopee</Link>
            <div className="sm:hidden flex items-center gap-2" suppressHydrationWarning>
              {isHydrated && user ? (
                <button onClick={() => setShowAccountMenu(!showAccountMenu)} className="p-2 hover:bg-white/10 rounded-md">
                  <User className="h-5 w-5" />
                </button>
              ) : (
                <button onClick={() => router.push("/login")} className="p-2 hover:bg-white/10 rounded-md">
                  <User className="h-5 w-5" />
                </button>
              )}
              <CartButton totalItems={totalItems} onClick={() => setIsCartOpen(true)} />
            </div>
            </div>
            <div className="w-full sm:flex-1 sm:max-w-md bg-white p-1 rounded-lg">
              <input type="text" placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-2 text-zinc-900 text-sm outline-none bg-transparent" />
            </div>
            <div className="hidden sm:flex items-center gap-2 sm:gap-3" suppressHydrationWarning>
              {isHydrated && user ? (
                <div className="relative">
                  <button onClick={() => setShowAccountMenu(!showAccountMenu)} className="flex items-center gap-1.5 text-sm font-semibold hover:bg-white/10 rounded-md px-2 py-1 transition">
                    <User className="h-4 w-4" />
                    <span>{user.fullName}</span>
                  </button>
                  {showAccountMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-zinc-200 py-1 z-50">
                      <Link href="/account" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                        <User className="h-4 w-4" /> My Account
                      </Link>
                      <Link href="/orders" onClick={() => setShowAccountMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                        <Package className="h-4 w-4" /> My Orders
                      </Link>
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="text-sm font-semibold hover:bg-white/10 rounded-md px-3 py-1.5 transition">Login</Link>
              )}
              <CartButton totalItems={totalItems} onClick={() => setIsCartOpen(true)} />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl p-4 grid grid-cols-1 md:grid-cols-4 gap-6 my-4">
        <aside className="bg-white p-4 rounded-xl border h-fit space-y-4">
          <div className="flex items-center space-x-2 font-semibold text-sm border-b pb-2"><SlidersHorizontal className="h-4 w-4" /><span>Filters</span></div>
          <div className="space-y-2">
            {["Electronic Devices", "Men's Apparel", "Home & Living"].map((cat, i) => (
              <label key={i} className="flex items-center space-x-2 text-sm cursor-pointer font-medium text-zinc-600">
                <input type="checkbox" checked={categories.includes(cat)} onChange={() => toggleCategory(cat)} className="rounded text-[#ee4d2d]" />
                <span>{cat}</span>
              </label>
            ))}
          </div>
        </aside>

        <main className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {filtered.map((prod) => (
            <div key={prod.id} onClick={() => router.push(`/product/${prod.id}`)} className="bg-white rounded-xl border p-4 flex flex-col justify-between cursor-pointer hover:shadow-md transition-all">
              <div>
                <div className="aspect-square bg-zinc-100 rounded-lg mb-3 flex items-center justify-center text-xs text-zinc-400 relative font-medium overflow-hidden group">
                  <ProductImage src={prod.image} alt={prod.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className={`absolute top-2 left-2 text-white font-bold text-[9px] px-2 py-0.5 rounded ${prod.badge === 'Shopee Mall' ? 'bg-blue-600' : 'bg-[#ee4d2d]'}`}>{prod.badge}</span>
                </div>
                <h4 className="text-xs font-semibold text-zinc-800 line-clamp-2 leading-tight min-h-[32px]">{prod.title}</h4>
              </div>
              <div className="mt-4 pt-2 border-t space-y-3">
                <div className="flex items-baseline justify-between"><span className="text-[#ee4d2d] font-bold text-base">₱{prod.price.toLocaleString()}</span><span className="text-[11px] text-zinc-400 line-through">₱{prod.oldPrice.toLocaleString()}</span></div>
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <div className="flex items-center text-amber-500 gap-0.5 font-bold"><Star className="h-3 w-3 fill-amber-500" /> {prod.rating}</div>
                  <div>{prod.sold} sold</div>
                </div>
                <button onClick={(e) => addToCart(prod, e)} className="w-full bg-[#ee4d2d] text-white py-2 rounded-lg text-xs font-bold hover:bg-[#d13b1d] transition-colors">Add to Cart</button>
              </div>
            </div>
          ))}
        </main>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end backdrop-blur-sm">
          <div className="w-full max-w-md bg-white h-full p-4 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex justify-between items-center border-b pb-3 mb-4">
                <span className="font-bold text-zinc-800 flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-[#ee4d2d]" /> Shopping Bag ({totalItems})</span>
                <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-zinc-100 rounded-md"><X className="h-5 w-5" /></button>
              </div>
              <div className="space-y-4 overflow-y-auto max-h-[70vh]">
                {cart.length === 0 ? <div className="text-center py-12 text-zinc-400 text-sm">Your basket is empty.</div> : cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm border-b pb-3">
                    <div className="min-w-0 flex-1 pr-2"><h4 className="font-semibold text-zinc-800 truncate">{item.title}</h4><span className="text-xs text-zinc-500">₱{item.price.toLocaleString()} × {item.quantity}</span></div>
                    <div className="flex items-center gap-3"><span className="font-bold text-zinc-900">₱{(item.price * item.quantity).toLocaleString()}</span><button onClick={() => removeFromCart(item.id)} className="text-zinc-400 hover:text-red-600 p-1"><Trash2 className="h-4 w-4" /></button></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t pt-4 space-y-4 bg-zinc-50 p-4 -mx-4 -mb-4">
              <div className="flex justify-between font-bold text-sm text-zinc-600"><span>Total Summary:</span><span className="text-xl font-black text-[#ee4d2d]">₱{totalPrice.toLocaleString()}</span></div>
              <button onClick={handleCheckout} disabled={totalItems === 0} className="w-full bg-zinc-900 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider disabled:bg-zinc-200 disabled:text-zinc-400 transition-colors">Proceed to Checkout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
