"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/app/contexts/AuthContext"
import { Package } from "lucide-react"
import Image from "next/image"

export default function OrdersPage() {
  const router = useRouter()
  const { user, orders, logout } = useAuth()
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  if (!isHydrated || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-zinc-900">Please sign in</h2>
          <p className="mt-2 text-sm text-zinc-500">You need to be logged in to view your orders.</p>
          <button onClick={() => router.push("/login")} className="mt-4 bg-[#ee4d2d] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">Sign In</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-4xl p-4 md:py-8">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm">
          <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">My Orders</h1>
              <p className="text-sm text-zinc-500 mt-1">Track and manage your orders</p>
            </div>
            <button onClick={() => { logout(); router.push("/") }} className="text-sm text-zinc-500 hover:text-red-600 font-medium">Logout</button>
          </div>

          <div className="p-6">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
                <p className="text-sm text-zinc-500">You have no orders yet.</p>
                <button onClick={() => router.push("/")} className="mt-4 bg-[#ee4d2d] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">Start Shopping</button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="border border-zinc-200 rounded-xl p-4 hover:shadow-sm transition">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-zinc-900">Order #{order.id.slice(0, 8)}</p>
                        <p className="text-xs text-zinc-500">{new Date(order.date).toLocaleDateString()}</p>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 capitalize">{order.status}</span>
                    </div>
                    <div className="space-y-2">
                      {order.items.map((item) => (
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
                    <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-700">Total</span>
                      <span className="text-sm font-bold text-[#ee4d2d]">₱{order.total.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
