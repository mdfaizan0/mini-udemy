export default function Home() {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">

            {/* HERO SECTION */}
            <section className="flex-1 flex items-center justify-center text-center px-6 py-20 relative">
                
                {/* soft glow */}
                <div className="absolute inset-0 bg-linear-to-br from-indigo-200/50 via-purple-200/30 to-transparent blur-3xl pointer-events-none"></div>

                <div className="relative z-10 max-w-3xl">
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
                        Upgrade Your Skills with  
                        <span className="text-indigo-600"> Mini Udemy</span>
                    </h1>

                    <p className="text-gray-600 text-lg md:text-xl mb-8">
                        Learn at your own pace with high-quality video courses, quizzes, 
                        progress tracking and more.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a 
                            href="/courses"
                            className="px-6 py-3 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-700 transition"
                        >
                            Browse Courses
                        </a>

                        <a 
                            href="/signup"
                            className="px-6 py-3 bg-white text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-50 transition"
                        >
                            Get Started
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}