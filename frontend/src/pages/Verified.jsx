import { Link } from "react-router-dom";

export default function Verified() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center text-gray-800">
            <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-md text-center">
                <div className="flex justify-center mb-6">
                    <div className="relative">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-12 h-12 text-green-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <span className="absolute inset-0 rounded-full ring-4 ring-green-300 animate-ping"></span>
                    </div>
                </div>

                <h1 className="text-3xl font-bold mb-3 text-green-700">
                    Email Verified!
                </h1>

                <p className="text-gray-600 leading-relaxed mb-6">
                    Your email address has been successfully confirmed.
                    Welcome to <span className="font-semibold text-blue-600">Mini-Udemy</span> —
                    where learning meets passion.
                </p>

                <Link
                    to="/login"
                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition-all"
                >
                    Continue to Login
                </Link>

                <div className="mt-8 text-sm text-gray-500">
                    <p>Didn’t request this? You can safely ignore this email.</p>
                </div>
            </div>
            <p className="mt-12 text-gray-400 text-sm">
                © {new Date().getFullYear()} Mini-Udemy · All rights reserved
            </p>
        </div>
    );
}