import { supabase } from "../supabase/supabaseClient.js"
import { getUserClient } from "../supabase/supabaseHelpers.js"

export async function verifyUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ message: "Missing Authorization header, please login first." })
    }

    const token = authHeader.split(" ")[1]
    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data?.user) {
      return res.status(401).json({ message: "Token Unauthorized/Expired." })
    }

    const userClient = getUserClient(req)

    const { data: userData, error: userError } = await userClient
      .from("users")
      .select("id, name, role, created_at, email")
      .eq("id", data.user.id)
      .single()

    if (userError) {
      console.error("Error fetching user profile:", userError.message)
      return res.status(401).json({ message: "Error fetching user profile." })
    }

    req.user = data.user
    req.userData = userData
    next()

  } catch (error) {
    console.error("Token verification failed:", error.message)
    return res.status(500).json({ message: "Internal server error." })
  }
}
