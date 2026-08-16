"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/app/contexts/AuthContext"
import { User, Package, LogOut, ChevronRight } from "lucide-react"
import Link from "next/link"

export default function AccountPage() {
  const router = useRouter()
  const { user, logout, orders } = useAuth()
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  if (!isHydrated || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-zinc-900">Please sign in</h2>
          <p className="mt-2 text-sm text-zinc-500">You need to be logged in to view your account.</p>
          <button onClick={() => router.push("/login")} className="mt-4 bg-[#ee4d2d] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#d13b1d] transition-colors">Sign In</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-4xl p-4 md:py-8">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm">
          <div className="p-6 border-b border-zinc-200">
            <h1 className="text-2xl font-bold text-zinc-900">My Account</h1>
            <p className="text-sm text-zinc-500 mt-1">Welcome back, {user.fullName}</p>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/orders" className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 hover:border-[#ee4d2d] hover:shadow-sm transition group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-100 rounded-lg group-hover:bg-[#ee4d2d]/10 transition">
                  <Package className="h-5 w-5 text-zinc-600 group-hover:text-[#ee4d2d]" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">My Orders</p>
                  <p className="text-xs text-zinc-500">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-zinc-400 group-hover:text-[#ee4d2d]" />
            </Link>

            <button onClick={() => { logout(); router.push("/") }} className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 hover:border-red-500 hover:shadow-sm transition group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-100 rounded-lg group-hover:bg-red-50 transition">
                  <LogOut className="h-5 w-5 text-zinc-600 group-hover:text-red-500" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-zinc-900">Logout</p>
                  <p className="text-xs text-zinc-500">Sign out of your account</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-zinc-400 group-hover:text-red-500" />
            </button>
          </div>

          <div className="p-6 border-t border-zinc-200">
            <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">Profile Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 text-zinc-400" />
                <span className="text-zinc-600">{user.fullName}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <span className="text-zinc-600">{user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
