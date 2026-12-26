import { timingSafeEqual } from "node:crypto"
import type { NextRequest } from "next/server"

export function isCronRequest(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  const expected = Buffer.from(`Bearer ${secret || ""}`)
  const received = Buffer.from(request.headers.get("authorization") || "")
  return !!secret && received.length === expected.length && timingSafeEqual(received, expected)
}
