import { useEffect, useState } from "react";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function InstructorSignup() {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            if (user.role === "student") navigate("/instructor/onboard");
            if (user.role === "instructor") navigate("/instructor/dashboard");
        }
    }, [user]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post("/auth/signup", {
                ...form,
                role: "instructor",
            });

            alert("Welcome aboard, instructor! Kindly check your email and then log in to continue.");
            navigate("/login");
        } catch (err) {
            console.error("Instructor signup failed:", err.response?.data || err.message);
            alert("Signup failed, please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <form
                onSubmit={handleSubmit}
                className="p-6 bg-white rounded shadow-md flex flex-col gap-4 w-80"
            >
                <h2 className="text-xl font-semibold text-center text-blue-700">
                    Instructor Registration
                </h2>
                <input
                    name="name"
                    type="text"
                    placeholder="Full Name"
                    className="border p-2"
                    value={form.name}
                    onChange={handleChange}
                />
                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    className="border p-2"
                    value={form.email}
                    onChange={handleChange}
                />
                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    className="border p-2"
                    value={form.password}
                    onChange={handleChange}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-purple-600 text-white py-2 rounded hover:bg-purple-700 disabled:bg-gray-400"
                >
                    {loading ? "Creating..." : "Become an Instructor"}
                </button>

                <p className="text-sm text-center mt-2">
                    Already teaching?{" "}
                    <span
                        onClick={() => navigate("/login")}
                        className="text-blue-600 cursor-pointer hover:underline"
                    >
                        Login here
                    </span>
                </p>
            </form>
        </div>
    );
}