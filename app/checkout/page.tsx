"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ShoppingBag, CreditCard, Truck, CheckCircle } from "lucide-react"
import { useAuth } from "@/app/contexts/AuthContext"
import { CART_KEY } from "@/app/data/constants"
import Image from "next/image"

type Step = "shipping" | "review" | "confirmation"

interface ShippingInfo {
  fullName: string
  email: string
  address: string
  city: string
  province: string
  zipCode: string
  phone: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { user, addOrder } = useAuth()
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  const [step, setStep] = useState<Step>("shipping")
  const [shipping, setShipping] = useState<ShippingInfo>({
    fullName: user?.fullName || "",
    email: user?.email || "",
    address: "",
    city: "",
    province: "",
    zipCode: "",
    phone: "",
  })
  const [orderId, setOrderId] = useState("")
  const [isPlacing, setIsPlacing] = useState(false)

  const cart = typeof window !== "undefined" ? JSON.parse(localStorage.getItem(CART_KEY) || "[]") : []
  const total = cart.reduce((sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity, 0)

  if (!isHydrated || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-zinc-900">Please sign in to checkout</h2>
          <p className="mt-2 text-sm text-zinc-500">You need an account to complete your purchase.</p>
          <button onClick={() => router.push("/login")} className="mt-4 bg-[#ee4d2d] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">Sign In</button>
        </div>
      </div>
    )
  }

  if (cart.length === 0 && step !== "confirmation") {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-zinc-900">Your cart is empty</h2>
          <p className="mt-2 text-sm text-zinc-500">Add items to your cart before checking out.</p>
          <button onClick={() => router.push("/")} className="mt-4 bg-[#ee4d2d] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">Continue Shopping</button>
        </div>
      </div>
    )
  }

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep("review")
  }

  const handlePlaceOrder = async () => {
    setIsPlacing(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      const newOrderId = crypto.randomUUID()
      const order = {
        id: newOrderId,
        date: new Date().toISOString(),
        items: cart,
        total,
        shipping,
        status: "pending" as const,
      }
      addOrder(order)
      setOrderId(newOrderId)
      localStorage.removeItem(CART_KEY)
      setStep("confirmation")
    } catch {
      alert("Failed to place order. Please try again.")
    } finally {
      setIsPlacing(false)
    }
  }

  if (step === "confirmation") {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-8 max-w-md w-full mx-4 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-zinc-900">Order Confirmed!</h1>
          <p className="mt-2 text-sm text-zinc-500">Thank you for your purchase. Your order has been placed successfully.</p>
          <p className="mt-1 text-xs text-zinc-400">Order ID: {orderId.slice(0, 8)}</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => router.push("/orders")} className="w-full bg-[#ee4d2d] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">View My Orders</button>
            <button onClick={() => router.push("/")} className="w-full border border-zinc-300 text-zinc-700 py-3 rounded-xl font-bold text-sm hover:bg-zinc-50 transition-colors">Continue Shopping</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-4xl p-4 md:py-8">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm">
          <div className="p-6 border-b border-zinc-200">
            <h1 className="text-2xl font-bold text-zinc-900">Checkout</h1>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className={`flex items-center gap-1.5 ${step === "shipping" ? "text-[#ee4d2d] font-semibold" : "text-zinc-500"}`}><Truck className="h-4 w-4" /> Shipping</span>
              <span className="text-zinc-300">→</span>
              <span className={`flex items-center gap-1.5 ${step === "review" ? "text-[#ee4d2d] font-semibold" : "text-zinc-500"}`}><CreditCard className="h-4 w-4" /> Review</span>
            </div>
          </div>

          <div className="p-6">
            {step === "shipping" && (
              <form onSubmit={handleShippingSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
                  <input type="text" required value={shipping.fullName} onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                  <input type="email" required value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Address</label>
                  <input type="text" required value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">City</label>
                    <input type="text" required value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Province</label>
                    <input type="text" required value={shipping.province} onChange={(e) => setShipping({ ...shipping, province: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">ZIP Code</label>
                    <input type="text" required value={shipping.zipCode} onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                    <input type="tel" required value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#ee4d2d] focus:border-transparent transition" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-[#ee4d2d] hover:bg-[#d13b1d] text-white py-3 rounded-xl font-bold text-sm transition-colors">Continue to Review</button>
              </form>
            )}

            {step === "review" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-3">Shipping Address</h3>
                  <div className="bg-zinc-50 rounded-lg p-4 text-sm text-zinc-600 space-y-1">
                    <p>{shipping.fullName}</p>
                    <p>{shipping.address}</p>
                    <p>{shipping.city}, {shipping.province} {shipping.zipCode}</p>
                    <p>{shipping.email}</p>
                    <p>{shipping.phone}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-3">Order Summary</h3>
                  <div className="space-y-2">
                    {cart.map((item: { id: number; title: string; price: number; quantity: number; image: string }) => (
                      <div key={item.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-zinc-100 overflow-hidden relative flex-shrink-0">
                            <Image src={item.image} alt={item.title} fill className="object-cover" />
                          </div>
                          <span className="text-zinc-700 truncate">{item.title}</span>
                        </div>
                        <span className="text-zinc-500 sm:text-right">x{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-zinc-200 flex items-center justify-between">
                    <span className="font-semibold text-zinc-900">Total</span>
                    <span className="text-lg font-bold text-[#ee4d2d]">₱{total.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep("shipping")} className="flex-1 border border-zinc-300 text-zinc-700 py-3 rounded-xl font-bold text-sm hover:bg-zinc-50 transition-colors">Back</button>
                  <button type="button" onClick={handlePlaceOrder} disabled={isPlacing} className="flex-1 bg-[#ee4d2d] hover:bg-[#d13b1d] disabled:bg-zinc-300 text-white py-3 rounded-xl font-bold text-sm transition-colors">{isPlacing ? "Placing Order..." : "Place Order"}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
