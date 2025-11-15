import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "../utils/axiosInstance";
import { ChevronDown, ChevronUp, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axios.get(`/courses/${id}`);
        setCourse(res.data);
      } catch (err) {
        console.error("Error fetching course details:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  useEffect(() => {
    const checkPurchaseStatus = async () => {
      if (!user) return;
      try {
        const res = await axios.get(`/payments/check/${id}`);
        if (res.data?.purchased) setHasPurchased(true);
      } catch (err) {
        console.error("Purchase check failed:", err.response?.data || err.message);
      }
    };
    checkPurchaseStatus();
  }, [id, user]);

  const toggleModule = (moduleId) => {
    setExpandedModule((prev) => (prev === moduleId ? null : moduleId));
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayment = async () => {
    if (!user) {
      alert("Please log in to purchase this course.");
      return;
    }
    setIsProcessing(true);

    try {
      const { data } = await axios.post("/payments/create-checkout-session", { course_id: id });

      if (!data?.order_id) throw new Error("Order creation failed.");

      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) throw new Error("Failed to load Razorpay.");

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: "Mini-Udemy",
        description: course.title,
        image: course.thumbnail_signed_url,
        order_id: data.order_id,
        handler: async function (response) {
          const verifyBody = {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            course_id: id,
            amount: data.amount
          };
          try {
            const verifyRes = await axios.post("/payments/verify", verifyBody);
            if (verifyRes.data?.success) {
              alert("Payment successful! Course unlocked.");
              setHasPurchased(true)
            } else {
              alert("Payment verification failed.");
            }
          } catch (verifyErr) {
            console.error("Verification failed:", verifyErr.response?.data || verifyErr.message);
            alert("Payment verification failed.");
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email
        },
        theme: {
          color: "#2563eb"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error("Payment error:", err.response?.data || err.message);
      alert("Payment could not be initiated.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading)
    return (
      <div className="text-center mt-16 text-lg text-gray-600 animate-pulse">
        Loading course details...
      </div>
    );

  if (!course)
    return <p className="text-center mt-10 text-red-500">Course not found.</p>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6 md:px-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 mb-10">
        <img
          src={course.thumbnail_signed_url}
          alt={course.title}
          className="w-full md:w-1/2 h-72 object-cover rounded-xl shadow-lg"
        />
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-800 mb-3">{course.title}</h1>
          <p className="text-gray-600 mb-4 leading-relaxed">{course.description}</p>
          <p>
            Instructor:{" "}
            <span className="font-medium text-gray-800">
              {course.users?.name}
            </span>
          </p>
          <div></div>
          <div className="flex items-center justify-between mt-4">
            <span className="text-blue-700 font-semibold text-xl">
              {course.is_premium ? `₹${course.price}` : "Free"}
            </span>

            {course.is_premium ? (
              hasPurchased ? (
                <button
                  onClick={() => {
                    navigate(`/course/learn/${id}`)
                  }}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-all"
                >
                  Go To Course
                </button>
              ) : (
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-all disabled:bg-gray-400"
                >
                  {isProcessing ? "Processing..." : "Buy Now"}
                </button>
              )
            ) : (
              <button
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-all"
                onClick={() => {
                  navigate(`/course/learn/${id}`)
                }}
              >
                Start Learning
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Course Content</h2>

        {course.modules?.length ? (
          <div className="divide-y divide-gray-200">
            {course.modules.map((mod) => (
              <div key={mod.id}>
                <button
                  onClick={() => toggleModule(mod.id)}
                  className="w-full text-left py-3 flex justify-between items-center font-medium text-gray-800 hover:text-blue-600"
                >
                  <span>
                    {mod.order_no}. {mod.title}
                  </span>
                  {expandedModule === mod.id ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {expandedModule === mod.id && (
                  <div className="pl-6 py-3 bg-gray-50 rounded-md">
                    {mod.videos?.length ? (
                      mod.videos.map((video) => (
                        <div key={video.id} className="flex items-center gap-2 py-1">
                          {video.is_free ? (
                            <Link
                              to={`/watch/${video.id}`}
                              className="text-blue-600 hover:underline"
                            >
                              🎬 {video.title}
                            </Link>
                          ) : (
                            <span className="flex items-center gap-2 text-gray-500">
                              <Lock size={14} />
                              {video.title}
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 text-sm">No videos in this module, come back soon.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No modules found for this course, come back soon.</p>
        )}
      </div>
    </div>
  );
}