import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function TeachPage() {
    const navigate = useNavigate();
    const { user } = useAuth()

    useEffect(() => {
        if (user && user.role === "instructor") navigate("/instructor/dashboard");
    }, [user]);

    return (
        <div className="flex flex-col items-center justify-center h-screen text-center">
            <h1 className="text-4xl font-bold mb-4">Teach on Mini-Udemy</h1>
            <p className="text-gray-600 max-w-xl mb-6">
                Share your expertise with thousands of learners and turn your knowledge into opportunity.
            </p>
            <button
                onClick={() => navigate("/instructor/signup")}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
                Get Started
            </button>
        </div>
    );
}