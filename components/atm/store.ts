"use client"

import useSWR, { mutate as swrMutate } from "swr"

const DATA_KEY = "atm.data"
const SESSION_KEY = "atm.session"
const LOCKOUT_THRESHOLD = 3
const LOCKOUT_MS = 30_000

export type Txn = {
  id: string
  type: "deposit" | "withdrawal"
  amount: number
  date: string
  balanceAfter: number
  note?: string
}

export type AtmData = {
  pin: string | null
  balance: number
  transactions: Txn[]
}

export type AtmSession = {
  authenticated: boolean
  attempts: number
  lockUntil: number | null
}

function now() {
  return Date.now()
}

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLS<T>(key: string, value: T) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(key, JSON.stringify(value))
}

function initData(): AtmData {
  return { pin: null, balance: 0, transactions: [] }
}

function initSession(): AtmSession {
  return { authenticated: false, attempts: 0, lockUntil: null }
}

const fetcher = (key: string) => {
  if (key === DATA_KEY) return Promise.resolve(readLS<AtmData>(DATA_KEY, initData()))
  if (key === SESSION_KEY) return Promise.resolve(readLS<AtmSession>(SESSION_KEY, initSession()))
  return Promise.resolve(null)
}

export function useAtmData() {
  return useSWR<AtmData>(DATA_KEY, fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
    revalidateOnReconnect: false,
  })
}

export function useAtmSession() {
  return useSWR<AtmSession>(SESSION_KEY, fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
    revalidateOnReconnect: false,
  })
}

function setData(updater: (prev: AtmData) => AtmData) {
  const prev = readLS<AtmData>(DATA_KEY, initData())
  const next = updater(prev)
  writeLS(DATA_KEY, next)
  swrMutate(DATA_KEY, next, false)
}

function setSession(updater: (prev: AtmSession) => AtmSession) {
  const prev = readLS<AtmSession>(SESSION_KEY, initSession())
  const next = updater(prev)
  writeLS(SESSION_KEY, next)
  swrMutate(SESSION_KEY, next, false)
}

export const actions = {
  registerPin(pin: string) {
    if (!/^\d{4}$/.test(pin)) throw new Error("PIN must be exactly 4 digits.")
    setData((d) => ({ ...d, pin }))
    setSession(() => ({ authenticated: true, attempts: 0, lockUntil: null }))
  },

  authenticate(inputPin: string) {
    const session = readLS<AtmSession>(SESSION_KEY, initSession())
    const data = readLS<AtmData>(DATA_KEY, initData())

    const locked = typeof session.lockUntil === "number" && session.lockUntil > now()
    if (locked) {
      const secondsLeft = Math.ceil((session.lockUntil - now()) / 1000)
      throw new Error(`Account locked. Try again in ${secondsLeft}s.`)
    }

    if (!data.pin) {
      throw new Error("No PIN set. Please create a PIN first.")
    }

    if (inputPin === data.pin) {
      setSession(() => ({ authenticated: true, attempts: 0, lockUntil: null }))
      return
    }

    const nextAttempts = (session.attempts ?? 0) + 1
    if (nextAttempts >= LOCKOUT_THRESHOLD) {
      setSession(() => ({
        authenticated: false,
        attempts: 0,
        lockUntil: now() + LOCKOUT_MS,
      }))
      throw new Error("Too many failed attempts. You are locked for 30 seconds.")
    } else {
      setSession((s) => ({ ...s, authenticated: false, attempts: nextAttempts, lockUntil: null }))
      throw new Error(`Incorrect PIN. Attempts: ${nextAttempts}/${LOCKOUT_THRESHOLD}.`)
    }
  },

  signOut() {
    setSession((s) => ({ ...s, authenticated: false }))
  },

  deposit(amount: number, note?: string) {
    if (amount <= 0 || !Number.isFinite(amount)) throw new Error("Enter a valid amount greater than 0.")
    setData((d) => {
      const newBalance = round2(d.balance + amount)
      const txn: Txn = {
        id: cryptoRandomId(),
        type: "deposit",
        amount: round2(amount),
        date: new Date().toISOString(),
        balanceAfter: newBalance,
        note,
      }
      return { ...d, balance: newBalance, transactions: [txn, ...d.transactions].slice(0, 200) }
    })
  },

  withdraw(amount: number, note?: string) {
    if (amount <= 0 || !Number.isFinite(amount)) throw new Error("Enter a valid amount greater than 0.")
    const data = readLS<AtmData>(DATA_KEY, initData())
    if (amount > data.balance) throw new Error("Insufficient funds.")
    setData((d) => {
      const newBalance = round2(d.balance - amount)
      const txn: Txn = {
        id: cryptoRandomId(),
        type: "withdrawal",
        amount: round2(amount),
        date: new Date().toISOString(),
        balanceAfter: newBalance,
        note,
      }
      return { ...d, balance: newBalance, transactions: [txn, ...d.transactions].slice(0, 200) }
    })
  },

  resetAll() {
    writeLS(DATA_KEY, initData())
    writeLS(SESSION_KEY, initSession())
    swrMutate(DATA_KEY)
    swrMutate(SESSION_KEY)
  },
}

export function formatCurrency(n: number, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(n)
  } catch {
    return `₹${n.toFixed(2)}`
  }
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

function cryptoRandomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `id_${Math.random().toString(36).slice(2)}`
}
