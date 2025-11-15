import { supabaseAdmin } from "../supabase/supabaseAdmin.js"
import { supabase } from "../supabase/supabaseClient.js"
import { getUserClient } from "../supabase/supabaseHelpers.js"
import dotenv from "dotenv"

dotenv.config()

export async function signup(req, res) {
    const { email, password, name, role } = req.body

    if (!email || !password || !name) {
        return res.status(400).json({ message: "Please fill all the required fields for signing up" })
    }

    try {
        const { data: userExist, error: userExistError } = await supabaseAdmin
            .from("users")
            .select("*")
            .eq("email", email.toLowerCase().trim())

        if (userExistError) {
            console.error("User signup error:", userExistError.message)
            return res.status(500).json({ message: "DB error: while signup.", code: userExistError.code })
        }

        if (userExist.length === 0) {
            const { data, error } = await supabase.auth.signUp({ email: email.toLowerCase().trim(), password, options: { data: { name, role: role || "student" }, emailRedirectTo: `${process.env.FRONTEND_URL}/verified` } })
            if (error) {
                console.error("User signup error:", error.message)
                return res.status(500).json({ message: "DB error: while signup.", code: error.code })
            }

            return res.status(201).json({
                user: {
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.user_metadata?.name,
                    role: data.user.user_metadata?.role
                }
            })
        } else {
            return res.status(409).json({ message: "User already exists" })
        }
    } catch (error) {
        console.error("Error signin up:", error.message)
        return res.status(500).json({ message: "Error signing up" })
    }
}

export async function login(req, res) {
    const { email, password } = req.body
    if (!email || !password) {
        return res.status(403).json({ message: "Please fill all the required fields for login" })
    }
    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            console.error("User login error:", error.message)
            return res.status(500).json({ message: "DB error: while login.", code: error.code })
        }

        const { data: user, error: userError } = await supabaseAdmin
            .from("users")
            .select("*")
            .eq("id", data.user.id)
            .single()
            
        if (userError) {
            console.error("User login error:", userError.message)
            return res.status(500).json({ message: "DB error: while login.", code: userError.code })
        }

        return res.status(200).json({ user, token: data.session.access_token })
    } catch (error) {
        console.error("Error login up:", error.message)
        return res.status(500).json({ message: "Error login up" })
    }
}

export async function getProfile(req, res) {
    const userId = req.user.id
    try {
        const { data: user, error } = await supabaseAdmin
            .from("users")
            .select("*")
            .eq("id", userId)
            .single()
        if (error) {
            console.error("Proflie query error:", error.message)
            return res.status(500).json({ message: "DB error: fetching the profile.", code: error.code })
        }
        return res.status(200).json({ user })
    } catch (error) {
        console.error("Error fetching user profile:", error.message)
        return res.status(500).json({ message: "Error fetching user profile" })
    }
}

export async function upgradeRole(req, res) {
    const user_id = req.userData.id;
    try {
        const userClient = getUserClient(req)
        const { error } = await userClient
            .from("users")
            .update({ role: "instructor" })
            .eq("id", user_id);

        if (error) {
            console.error("Role upgrade error:", error);
            return res.status(500).json({ message: "Failed to upgrade user role." });
        }

        return res.status(200).json({ message: "User upgraded to instructor successfully." });
    } catch (error) {
        console.error("Error upgrading role:", error.message);
        return res.status(500).json({ message: "Server error during role upgrade." });
    }
}