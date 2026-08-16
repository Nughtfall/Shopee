"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Star, ShoppingCart, User, LogOut, Package } from "lucide-react"
import { PRODUCTS, type Product, FALLBACK_IMG } from "@/app/data/products"
import { CART_KEY } from "@/app/data/constants"
import { useAuth } from "@/app/contexts/AuthContext"
import Image from "next/image"
import Link from "next/link"

interface CartItem extends Product {
  quantity: number;
}

function addToCart(product: Product) {
  if (typeof window === "undefined") return
  try {
    const saved = localStorage.getItem(CART_KEY)
    const cart: CartItem[] = saved ? JSON.parse(saved) : []
    const exist = cart.find((item) => item.id === product.id)
    if (exist) {
      const updated = cart.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      localStorage.setItem(CART_KEY, JSON.stringify(updated))
    } else {
      localStorage.setItem(CART_KEY, JSON.stringify([...cart, { ...product, quantity: 1 }]))
    }
  } catch {
    // ignore localStorage errors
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

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user, logout } = useAuth()
  const [isHydrated, setIsHydrated] = React.useState(false)

  React.useEffect(() => {
    setIsHydrated(true)
  }, [])
  const product = PRODUCTS.find((p) => p.id === Number(params.id))

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 p-4">
        <h2 className="text-lg font-bold text-zinc-800">Product Not Found</h2>
        <button onClick={() => router.push("/")} className="mt-4 text-sm text-[#ee4d2d] flex items-center gap-1 font-semibold"><ArrowLeft className="h-4 w-4" /> Return to Marketplace</button>
      </div>
    )
  }

  const handleAddToBag = () => {
    addToCart(product)
    alert(`Added ${product.title} to your bag!`)
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
      <header className="bg-white border-b sticky top-0 z-10 p-4 shadow-sm">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-2">
          <button onClick={() => router.push("/")} className="hover:text-[#ee4d2d] transition-colors flex items-center gap-1.5 text-sm font-semibold text-zinc-600"><ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Back to Storefront</span><span className="sm:hidden">Back</span></button>
          <div className="flex items-center gap-2 sm:gap-3" suppressHydrationWarning>
            {isHydrated && user ? (
              <div className="relative group">
                <button className="flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-zinc-900">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.fullName}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-zinc-200 py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <Link href="/account" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50"><User className="h-4 w-4" /> My Account</Link>
                  <Link href="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50"><Package className="h-4 w-4" /> My Orders</Link>
                  <button onClick={() => { logout(); router.push("/") }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="text-sm font-semibold text-zinc-600 hover:text-zinc-900">Login</Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4 md:py-8">
        <div className="bg-white rounded-2xl border p-6 grid grid-cols-1 md:grid-cols-2 gap-8 shadow-sm">
          <div className="aspect-square bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-400 relative border font-medium overflow-hidden">
            <ProductImage src={product.image} alt={product.title} className="w-full h-full object-cover" />
            <span className={`absolute top-4 left-4 text-white font-bold text-[10px] px-2.5 py-1 rounded-sm shadow-sm ${product.badge === 'Shopee Mall' ? 'bg-blue-600' : 'bg-[#ee4d2d]'}`}>{product.badge}</span>
          </div>
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 leading-tight">{product.title}</h1>
              <div className="flex items-center space-x-2 text-sm text-zinc-500">
                <div className="flex items-center text-amber-500 gap-0.5 font-bold"><span>{product.rating}</span><Star className="h-4 w-4 fill-amber-500 stroke-amber-500" /></div>
                <span>•</span>
                <div>{product.sold} Sold</div>
              </div>
              <div className="bg-zinc-50 p-4 rounded-xl flex items-baseline space-x-4 border border-zinc-100"><span className="text-2xl font-black text-[#ee4d2d]">₱{product.price.toLocaleString()}</span><span className="text-sm text-zinc-400 line-through">₱{product.oldPrice.toLocaleString()}</span></div>
              <div className="space-y-1"><h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Description</h3><p className="text-sm text-zinc-600 leading-relaxed font-normal">{product.desc}</p></div>
            </div>
            <button onClick={handleAddToBag} className="w-full bg-[#ee4d2d] hover:bg-[#d13b1d] text-white py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"><ShoppingCart className="h-4 w-4" /> Add to Shopping Bag</button>
          </div>
        </div>
      </main>
    </div>
  )
}
