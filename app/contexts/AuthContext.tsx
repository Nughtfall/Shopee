"use client"

import * as React from "react"
import { type User, type Order, USERS_KEY, SESSION_KEY, ORDERS_KEY } from "@/app/data/auth"

export interface AuthContextValue {
  user: User | null
  orders: Order[]
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signup: (fullName: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  isLoading: boolean
  addOrder: (order: Order) => void
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

function getUsers(): Record<string, { id: string; fullName: string; email: string; password: string }> {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveUsers(users: Record<string, { id: string; fullName: string; email: string; password: string }>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function getSession(): User | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveSession(user: User | null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(SESSION_KEY)
  }
}

function getOrders(): Order[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveOrders(orders: Order[]) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
}

function getInitialData() {
  if (typeof window === "undefined") {
    return { user: null as User | null, orders: [] as Order[] }
  }
  const session = getSession()
  if (!session) {
    return { user: null, orders: [] as Order[] }
  }
  const allOrders = getOrders()
  const userOrders = allOrders.filter((o) => o.shipping.email === session.email)
  return { user: session, orders: userOrders }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initial = getInitialData()
  const [user, setUser] = React.useState<User | null>(initial.user)
  const [orders, setOrders] = React.useState<Order[]>(initial.orders)
  const [isLoading] = React.useState(false)

  const login = async (email: string, password: string) => {
    const users = getUsers()
    const found = Object.values(users).find((u) => u.email === email && u.password === password)
    if (!found) {
      return { ok: false, error: "Invalid email or password." }
    }
    const sessionUser: User = { id: found.id, fullName: found.fullName, email: found.email }
    saveSession(sessionUser)
    setUser(sessionUser)
    const allOrders = getOrders()
    const userOrders = allOrders.filter((o) => o.shipping.email === email)
    setOrders(userOrders)
    return { ok: true }
  }

  const signup = async (fullName: string, email: string, password: string) => {
    const users = getUsers()
    const exists = Object.values(users).some((u) => u.email === email)
    if (exists) {
      return { ok: false, error: "An account with this email already exists." }
    }
    const id = crypto.randomUUID()
    users[id] = { id, fullName, email, password }
    saveUsers(users)
    const sessionUser: User = { id, fullName, email }
    saveSession(sessionUser)
    setUser(sessionUser)
    setOrders([])
    return { ok: true }
  }

  const logout = () => {
    saveSession(null)
    setUser(null)
    setOrders([])
  }

  const addOrder = (order: Order) => {
    const allOrders = getOrders()
    allOrders.unshift(order)
    saveOrders(allOrders)
    setOrders((prev) => [order, ...prev])
  }

  return (
    <AuthContext.Provider value={{ user, orders, login, signup, logout, isLoading, addOrder }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
