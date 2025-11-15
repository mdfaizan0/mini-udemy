import { useAuth } from "../context/AuthContext";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function TeachOnboard() {
    const { user, logout } = useAuth();
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;
        if (user.role === "instructor") navigate("/instructor/dashboard");
    }, [user]);

    const handleConfirm = async () => {
        try {
            setSubmitting(true);
            await axios.patch("/auth/upgrade-role");
            user.role = "instructor";
            localStorage.setItem("user", JSON.stringify(user));
            navigate("/dashboard/instructor");
        } catch (err) {
            console.error("Role upgrade failed:", err.response?.data || err.message);
            alert("Failed to upgrade role.");
            if (err.response?.status === 401) logout();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto mt-16 text-center">
            <h2 className="text-3xl font-semibold mb-6">Ready to Become an Instructor?</h2>
            <p className="mb-6 text-gray-700">
                We’re thrilled to have you share your knowledge! Tell us a bit about your teaching journey.
            </p>
            <div className="flex flex-col gap-3 mb-8">
                <input className="border p-2" placeholder="Years of teaching experience" />
                <input className="border p-2" placeholder="Comfort level with recording videos (1-10)" />
            </div>

            <button
                onClick={handleConfirm}
                disabled={submitting}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
            >
                {submitting ? "Upgrading..." : "Confirm and Start Teaching"}
            </button>
        </div>
    );
}