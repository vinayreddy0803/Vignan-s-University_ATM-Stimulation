"use client"

import { useAtmData, useAtmSession } from "./store"
import { AuthForm } from "./auth-form"
import { Dashboard } from "./dashboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ATMApp() {
  const { data } = useAtmData()
  const { data: session } = useAtmSession()

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">VIGNAN&apos;S UNIVERSITY ATM</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          This is a client-side simulation for learning purposes only.
        </CardContent>
      </Card>

      {!session?.authenticated ? <AuthForm hasPin={Boolean(data?.pin)} /> : <Dashboard />}
    </section>
  )
}
