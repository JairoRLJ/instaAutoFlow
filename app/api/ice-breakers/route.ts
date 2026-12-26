import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase-server"
import { GRAPH } from "@/lib/instagram-api"
import { getInstagramSession } from "@/lib/instagram-session"

export async function GET(request: NextRequest) {
    try {
        const userId = getInstagramSession(request)

        if (!userId) return NextResponse.json({ error: "Entre novamente com o Instagram." }, { status: 401 })

        const supabase = await getSupabaseServerClient()
        const { data, error } = await supabase
            .from("ice_breakers")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: true })

        if (error) throw error

        return NextResponse.json(data)
    } catch (error) {
        console.error("Ice Breaker GET Error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const userId = getInstagramSession(request)
        if (!userId) return NextResponse.json({ error: "Entre novamente com o Instagram." }, { status: 401 })
        const { iceBreakers } = await request.json()

        // Validate before the delete below, so a bad payload cannot wipe the saved questions.
        if (!Array.isArray(iceBreakers) || iceBreakers.length > 4
            || iceBreakers.some((ib) => !ib?.question?.trim?.() || !ib?.response?.trim?.())) {
            return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
        }

        const supabase = await getSupabaseServerClient()

        // 1. Update Database (Replace all for simplicity or Upsert)
        // Strategy: Delete all for user and re-insert. Simple and effective for limited list (max 4).
        const { error: deleteError } = await supabase
            .from("ice_breakers")
            .delete()
            .eq("user_id", userId)

        if (deleteError) throw deleteError

        const { data: inserted, error: insertError } = await supabase
            .from("ice_breakers")
            .insert(iceBreakers.map((ib: any) => ({
                user_id: userId,
                question: ib.question,
                response: ib.response,
                is_active: true
            })))
            .select()

        if (insertError) throw insertError

        // 2. Sync to Instagram
        const { data: user } = await supabase.from("users").select("access_token,business_account_id:business_account_id::text").eq("id", userId).single()

        if (user && user.access_token && user.business_account_id) {
            // Construct IG Payload
            const ice_breakers = inserted.map((ib: any) => ({
                question: ib.question,
                payload: `ICE_BREAKER_${ib.id}`
            }))

            const response = await fetch(
                `${GRAPH}/${user.business_account_id}/messenger_profile?access_token=${user.access_token}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ice_breakers: ice_breakers.length ? [{ call_to_actions: ice_breakers }] : [],
                        platform: "instagram" // Important
                    })
                }
            )
            const igResult = await response.json()
            if (igResult.error) {
                console.error("IG Sync Error", igResult.error)
                return NextResponse.json({ success: true, warning: "Saved to DB but IG Sync failed", error: igResult.error }, { status: 200 })
            }
        }

        return NextResponse.json({ success: true, data: inserted })

    } catch (error) {
        console.error("Ice Breaker POST Error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
