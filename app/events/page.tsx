"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function EventsRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/public?page=events")
  }, [router])

  return null
}

