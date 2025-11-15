import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="p-4 bg-blue-600 text-white flex justify-between items-center">
      <div className="flex gap-4">
        <Link to="/courses">Courses</Link>
        {user && <Link to="/dashboard/student">Student Dashboard</Link>}
        {user?.role === "instructor" && <Link to="/dashboard/instructor">Instructor Dashboard</Link>}
        {user?.role !== "instructor" ? <Link to="/teach" className="font-semibold hover:underline">Teach on Mini-Udemy</Link> : null}
      </div>
      <div className="flex gap-4 items-center">
        {user ? (
          <>
            <span>Hello, {user.name}</span>
            <button
              onClick={logout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}