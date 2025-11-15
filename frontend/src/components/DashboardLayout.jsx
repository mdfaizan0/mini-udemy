import { Link, useNavigate } from "react-router-dom";

export default function DashboardLayout({ children }) {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"))

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r hidden md:flex flex-col">
                <div className="p-5 border-b">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Dashboard
                    </h2>
                </div>

                <nav className="flex-1 p-4 space-y-3 text-gray-700">
                    <Link
                        to="/dashboard/student"
                        className="block px-3 py-2 rounded hover:bg-gray-100"
                    >
                        Student Dashboard
                    </Link>

                    {user?.role !== "student" && <Link
                        to="/dashboard/instructor"
                        className="block px-3 py-2 rounded hover:bg-gray-100"
                    >
                        Instructor Dashboard
                    </Link>}

                    <button
                        onClick={() => navigate("/courses")}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
                    >
                        Browse Courses
                    </button>
                </nav>
            </aside>

            {/* Main content */}
            <main className="flex-1 p-6">
                {children}
            </main>
        </div>
    );
}