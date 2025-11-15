export async function requireAdmin(req, res, next) {
    try {
        let role = req.userData?.role

        if (role !== "instructor" && role !== "admin") {
            return res.status(403).json({ message: "Access denied. Instructors only." })
        }

        next()
    } catch (error) {
        console.error("Role check failed:", error.message)
        return res.status(500).json({ message: "Role check failed" })
    }
}