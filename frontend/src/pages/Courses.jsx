import { useEffect, useState, useMemo } from "react";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState("all"); // all | free | premium
  const [sortOrder, setSortOrder] = useState("none"); // none | asc | desc
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get("/courses");
        if (res.data?.success && Array.isArray(res.data.courses)) {
          setCourses(res.data.courses);
        } else {
          setCourses([]);
        }
      } catch (err) {
        console.error("Error fetching courses:", err.response?.data || err.message);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // derived filtered + sorted courses
  const filteredCourses = useMemo(() => {
    let list = [...courses];

    // search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }

    // free/premium filter
    if (priceFilter === "free") list = list.filter((c) => !c.is_premium);
    if (priceFilter === "premium") list = list.filter((c) => c.is_premium);

    // sorting
    if (sortOrder === "asc") list.sort((a, b) => a.price - b.price);
    if (sortOrder === "desc") list.sort((a, b) => b.price - a.price);

    return list;
  }, [courses, searchQuery, priceFilter, sortOrder]);

  if (loading)
    return (
      <div className="text-center mt-16 text-lg text-gray-600 animate-pulse">
        Loading courses...
      </div>
    );

  return (
    <div className="p-8 bg-linear-to-br from-gray-50 to-blue-50 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-10 text-gray-800">
        Explore Courses
      </h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8 bg-white p-4 rounded-lg shadow">
        {/* Search */}
        <input
          type="text"
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Free / Premium */}
        <div className="flex gap-2 items-center">
          <label className="text-sm text-gray-700 font-medium">Filter:</label>
          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All</option>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex gap-2 items-center">
          <label className="text-sm text-gray-700 font-medium">Sort by Price:</label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="none">None</option>
            <option value="asc">Low → High</option>
            <option value="desc">High → Low</option>
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <p className="text-center text-gray-500">No courses match your filters.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden cursor-pointer"
              onClick={() => navigate(`/course/${course.id}`)}
            >
              <img
                src={
                  course.thumbnail_signed_url ||
                  "https://via.placeholder.com/400x240?text=No+Thumbnail"
                }
                alt={course.title}
                className="w-full h-44 object-cover"
              />

              <div className="p-5 flex flex-col justify-between h-48">
                <div>
                  <h2 className="font-semibold text-lg text-gray-800 truncate">
                    {course.title}
                  </h2>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-blue-700 font-semibold">
                    {course.is_premium ? `₹${course.price}` : "Free"}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/course/${course.id}`);
                    }}
                    className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}