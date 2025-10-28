"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useAtmData, actions, formatCurrency } from "./store"

export function Dashboard() {
  const { data } = useAtmData()
  const [depositAmt, setDepositAmt] = useState("")
  const [withdrawAmt, setWithdrawAmt] = useState("")
  const [error, setError] = useState<string | null>(null)

  const onDeposit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const amt = Number.parseFloat(depositAmt)
    try {
      actions.deposit(Number.isFinite(amt) ? amt : 0)
      setDepositAmt("")
    } catch (err: any) {
      setError(err?.message ?? "Deposit failed.")
    }
  }

  const onWithdraw = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const amt = Number.parseFloat(withdrawAmt)
    try {
      actions.withdraw(Number.isFinite(amt) ? amt : 0)
      setWithdrawAmt("")
    } catch (err: any) {
      setError(err?.message ?? "Withdrawal failed.")
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Account Overview</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div className="text-muted-foreground">Current Balance</div>
          <div className="text-xl font-semibold">{formatCurrency(data?.balance ?? 0, "INR")}</div>
        </CardContent>
        <CardFooter className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => actions.signOut()}>
            Sign out
          </Button>
          <Button variant="destructive" onClick={() => actions.resetAll()}>
            Reset account
          </Button>
        </CardFooter>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Deposit</CardTitle>
          </CardHeader>
          <form onSubmit={onDeposit}>
            <CardContent className="grid gap-2">
              <Label htmlFor="deposit">Amount (INR)</Label>
              <Input
                id="deposit"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="1000.00"
                value={depositAmt}
                onChange={(e) => setDepositAmt(e.target.value)}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit">Deposit</Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Withdraw</CardTitle>
          </CardHeader>
          <form onSubmit={onWithdraw}>
            <CardContent className="grid gap-2">
              <Label htmlFor="withdraw">Amount (INR)</Label>
              <Input
                id="withdraw"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="500.00"
                value={withdrawAmt}
                onChange={(e) => setWithdrawAmt(e.target.value)}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" variant="default">
                Withdraw
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Transactions />
    </div>
  )
}

function Transactions() {
  const { data } = useAtmData()
  const txns = data?.transactions ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>
      <CardContent>
        {txns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2">Type</th>
                  <th className="py-2 pr-2 text-right">Amount</th>
                  <th className="py-2 pr-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t.id} className="border-t">
                    <td className="py-2 pr-2">{new Date(t.date).toLocaleString()}</td>
                    <td className="py-2 pr-2">
                      <span
                        className={
                          t.type === "deposit" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                        }
                      >
                        {t.type === "deposit" ? "Deposit" : "Withdrawal"}
                      </span>
                    </td>
                    <td className="py-2 pr-2 text-right">{formatCurrency(t.amount, "INR")}</td>
                    <td className="py-2 pr-2 text-right">{formatCurrency(t.balanceAfter, "INR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Separator className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Showing latest {txns.length} transaction{txns.length === 1 ? "" : "s"}.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
