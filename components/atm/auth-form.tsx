"use client"

import type React from "react"

import { useMemo, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAtmSession, useAtmData, actions } from "./store"

export function AuthForm({ hasPin }: { hasPin: boolean }) {
  const { data: session } = useAtmSession()
  const { data } = useAtmData()

  const [pin, setPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const lockedSecondsLeft = useMemo(() => {
    if (!session?.lockUntil) return 0
    const delta = Math.max(0, session.lockUntil - Date.now())
    return Math.ceil(delta / 1000)
  }, [session?.lockUntil])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (!hasPin || !data?.pin) {
        if (pin.length !== 4 || !/^\d{4}$/.test(pin)) throw new Error("PIN must be exactly 4 digits.")
        if (pin !== confirmPin) throw new Error("PIN entries do not match.")
        actions.registerPin(pin)
      } else {
        actions.authenticate(pin)
      }
      setPin("")
      setConfirmPin("")
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{hasPin ? "Enter PIN" : "Create a 4‑digit PIN"}</CardTitle>
        <CardDescription>
          {hasPin
            ? "Provide your PIN to access your account."
            : "First-time setup: choose a 4‑digit PIN to protect your account."}
        </CardDescription>
      </CardHeader>

      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="pin">{hasPin ? "PIN" : "New PIN"}</Label>
            <Input
              id="pin"
              inputMode="numeric"
              type="password"
              maxLength={4}
              pattern="\d{4}"
              autoComplete="off"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              aria-invalid={Boolean(error)}
            />
          </div>

          {!hasPin && (
            <div className="grid gap-2">
              <Label htmlFor="confirmPin">Confirm PIN</Label>
              <Input
                id="confirmPin"
                inputMode="numeric"
                type="password"
                maxLength={4}
                pattern="\d{4}"
                autoComplete="off"
                placeholder="••••"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              />
            </div>
          )}

          {lockedSecondsLeft > 0 && (
            <p className="text-sm text-destructive">
              Locked due to failed attempts. Try again in {lockedSecondsLeft}s.
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>

        <CardFooter className="flex items-center gap-2">
          <Button type="submit" disabled={loading || lockedSecondsLeft > 0}>
            {loading ? (hasPin ? "Checking..." : "Saving...") : hasPin ? "Unlock" : "Save PIN"}
          </Button>
          {hasPin && <span className="text-muted-foreground text-sm">Attempts: {session?.attempts ?? 0}/3</span>}
        </CardFooter>
      </form>
    </Card>
  )
}
