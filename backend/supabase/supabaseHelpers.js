import { createClient } from "@supabase/supabase-js"

export function getUserClient(req) {
    const token = req.headers.authorization?.split(" ")[1]
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${token}` } }
    }
    )
}