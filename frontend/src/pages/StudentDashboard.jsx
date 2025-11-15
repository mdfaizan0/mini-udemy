import { useEffect, useState } from "react";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import DashboardCard from "../components/DashboardCard";
import ProgressBar from "../components/ProgressBar";

export default function StudentDashboard() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await axios.get("/courses/getdb/dbtype?role=student");
                const purchasedCourses = res.data; // already array

                const enriched = await Promise.all(
                    purchasedCourses.map(async (course) => {
                        try {
                            const progRes = await axios.get(`/courses/course/${course.id}`);

                            const progress =
                                progRes.data?.progress?.progressPercent ??
                                0;

                            return { ...course, progress };
                        } catch {
                            return { ...course, progress: 0 };
                        }
                    })
                );

                setCourses(enriched);
            } catch (err) {
                console.error("Dashboard fetch failed:", err.response?.data || err.message);
                setCourses([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <DashboardLayout>
                <p className="text-gray-500 animate-pulse">Loading your dashboard...</p>
            </DashboardLayout>
        );
    }

    if (!courses || courses.length === 0) {
        return (
            <DashboardLayout>
                <div className="p-6 text-center text-gray-600">
                    <h2 className="text-xl font-semibold">No Courses Yet</h2>
                    <p className="mt-2">You haven’t purchased any courses. Explore our catalog!</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <h1 className="text-2xl font-semibold mb-6 text-gray-800">Your Courses</h1>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                    <DashboardCard
                        key={course.id}
                        title={course.title}
                        thumb={course.thumbnail_signed_url}
                        amountPaid={course.amount}
                        purchaseDate={course.purchase_date}
                        footerElement={
                            <div className="w-full mt-3">
                                <ProgressBar progress={course.progress} />
                                <button
                                    onClick={() => navigate(`/course/learn/${course.id}`)}
                                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                                >
                                    Continue Learning
                                </button>
                            </div>
                        }
                    />
                ))}
            </div>
        </DashboardLayout>
    );
}