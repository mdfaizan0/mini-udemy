import { supabaseAdmin } from "../supabase/supabaseAdmin.js"
import { supabase } from "../supabase/supabaseClient.js"
import { getUserClient } from "../supabase/supabaseHelpers.js"

export async function getAllCourses(_, res) {
    try {
        const { data, error } = await supabase
            .from("courses")
            .select(`
                    id,
                    title,
                    description,
                    is_premium,
                    created_at,
                    price,
                    instructor_id,
                    users (name, email),
                    thumbnail_path
            `)
        if (error) {
            console.error("Error fetching courses:", error)
            return res.status(500).json({ message: "DB error: getting all courses.", code: error.code })
        }

        const dataWithThumb = await getDataWithThumb(data)

        return res.status(200).json({ success: true, courses: dataWithThumb })
    } catch (error) {
        console.error("Error fetching courses:", error.message)
        return res.status(500).json({ message: "Error fetching courses" })
    }
}

export async function getCourse(req, res) {
    const { courseId } = req.params;

    try {
        const token = req.headers?.authorization?.split(" ")[1];
        const isAuthenticated = !!token;
        const client = isAuthenticated ? getUserClient(req) : supabase;

        // Fetch course details
        const { data: course, error: courseError } = await supabaseAdmin
            .from("courses")
            .select(`
                id, title, description, price, is_premium, thumbnail_path, created_at, instructor_id, users!inner(name)
            `)
            .eq("id", courseId)
            .single();
        if (courseError) {
            console.error("Course query error:", courseError);
            return res.status(500).json({ message: "Error fetching course details." });
        }

        // Generate signed thumbnail URL
        const { data: signedThumb, error: thumbError } = await supabaseAdmin.storage
            .from("course-thumb")
            .createSignedUrl(course.thumbnail_path, 3600);

        if (thumbError) {
            console.error("Thumbnail signed URL error:", thumbError);
            return res.status(500).json({ message: "Error generating course thumbnail URL." });
        }

        // Fetch all modules with their videos
        const { data: modules, error: modulesError } = await supabaseAdmin
            .from("modules")
            .select(`
                id, title, description, order_no, created_at,
                videos (id, title, description, is_free, created_at)
            `)
            .eq("course_id", courseId)
            .order("order_no", { ascending: true });

        if (modulesError) {
            console.error("Modules fetch error:", modulesError);
            return res.status(500).json({ message: "Error fetching modules." });
        }

        // Combine and send final response
        return res.status(200).json({
            ...course,
            thumbnail_signed_url: signedThumb.signedUrl,
            modules
        });
    } catch (error) {
        console.error("Unexpected error in getCourse:", error.message);
        return res.status(500).json({ message: "Server error fetching course" });
    }
}

export async function createCourse(req, res) {
    const { title, description, price } = req.body;
    const file = req.file
    const instructor_id = req.userData.id

    if (!title || !description || !price || !file) {
        return res.status(400).json({ message: "Please enter the required fields in Course section." })
    }

    try {
        const timestamp = Date.now()
        const safeFilename = file.originalname.replace(/\s+/g, "_")
        const storagePath = `${instructor_id}/${timestamp}-${safeFilename}`
        const userClient = getUserClient(req)

        const { error: thumbError } = await supabaseAdmin.storage
            .from("course-thumb")
            .upload(storagePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (thumbError) {
            console.error("Supabase upload error:", thumbError);
            return res.status(500).json({ message: "Error uploading thumbnail to storage." });
        }

        const { data: courseData, error: courseError } = await userClient
            .from("courses")
            .insert([
                {
                    instructor_id,
                    title,
                    description,
                    thumbnail_path: storagePath,
                    is_premium: price > 0 ? true : false,
                    price: Number(price).toFixed(2)
                }
            ])
            .select("id, title, instructor_id")

        if (courseError) {
            console.error("Course insert error:", courseError)
            await supabaseAdmin.storage.from("course-thumb").remove([storagePath])
            return res.status(500).json({ message: "DB error: creating a course.", code: courseError.code })
        }

        return res.status(201).json({ message: "Course created successfully", course: courseData[0] })
    } catch (error) {
        console.error("Error creating course:", error.message)
        return res.status(500).json({ message: "Error creating course" })
    }
}

export async function updateCourse(req, res) {
    const { title, description, price } = req.body
    const file = req.file
    const { courseId } = req.params
    if (!title && !description && !file && !price) {
        return res.status(400).json({ message: "Please enter anyone of the field to update in Course section" })
    }

    const updates = {}

    try {
        const userClient = getUserClient(req)
        if (title) updates.title = title
        if (description) updates.description = description
        if (price) updates.is_premium = price > 0 ? true : false
        if (price) updates.price = Number(price).toFixed(2)
        if (file) {
            const instructor_id = req.userData.id
            const timestamp = Date.now()
            const safeFilename = file.originalname.replace(/\s+/g, "_")
            const storagePath = `${instructor_id}/${timestamp}-${safeFilename}`

            // fetch thumb path
            const { data: oldThumb, error: oldThumbError } = await userClient
                .from("courses")
                .eq("id", courseId)
                .select("thumbnail_path")
                .single()
            if (oldThumbError) {
                console.error("Error while finding path of old thumbnail.", oldThumbError)
                return res.status(500).json({ message: "Error while finding path of old thumbnail." });
            }

            // remove old thumb if exists
            if (oldThumb?.thumbnail_path) {
                const { error: oldThumbStorageError } = await supabaseAdmin.storage
                    .from("course-thumb")
                    .remove([oldThumb.thumbnail_path])
                if (oldThumbStorageError) {
                    console.error("Error while deleting old thumbnail.", oldThumbStorageError)
                    return res.status(500).json({ message: "Error while deleting old thumbnail." });
                }
            }

            // upload new thumb
            const { error: newThumbError } = await supabaseAdmin.storage
                .from("course-thumb")
                .upload(storagePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false
                })
            if (newThumbError) {
                console.error("Error while updating thumbnail.", newThumbError)
                return res.status(500).json({ message: "Error while updating thumbnail." });
            } else {
                updates.thumbnail_path = storagePath
            }
        }

        // update DB
        const { data: updatedCourse, error: updatedCourseError } = await userClient
            .from("courses")
            .update({ ...updates })
            .select("*")
            .eq("id", courseId)
        if (updatedCourseError) {
            console.error("Course update error:", updatedCourseError)
            return res.status(400).json({ message: "DB error: updating a course.", code: error.code })
        }
        if (updateCourse.length === 0) return res.status(403).json({ message: "Unauthorized or course not found" });
        return res.status(200).json({ message: "Course updated successfully", course: updatedCourse[0] })
    } catch (error) {
        console.error("Error updating course:", error.message)
        return res.status(500).json({ message: "Error updating course" })
    }
}

export async function deleteCourse(req, res) {
    const { courseId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data: modules, error: modulesError } = await userClient
            .from("modules")
            .select("id")
            .eq("course_id", courseId)

        if (modulesError) {
            console.error("Error fetching modules for course:", modulesError);
            return res.status(500).json({ message: "Error fetching related modules." });
        }

        const moduleIds = modules.map(m => m.id)

        const allVideos = []

        if (moduleIds.length > 0) {
            const { data: videos, error: videosError } = await supabaseAdmin.storage
                .from("videos")
                .select("storage_path")
                .in("module_id", moduleIds)

            if (videosError) {
                console.error("Error fetching videos for course:", videosError);
            } else {
                allVideos = videos;
            }
        }

        if (allVideos.length > 0) {
            const paths = allVideos.map(v => v.storage_path)
            const { error: videosError } = await supabaseAdmin.storage
                .from("videos")
                .remove(paths)

            if (videosError) {
                console.error("Error deleting videos from storage:", videosError);
            }
        }

        const { data: deleted, error } = await userClient
            .from("courses")
            .delete()
            .eq("id", courseId)
            .select("id")

        if (error) {
            console.error("Course deletion error:", error)
            return res.status(400).json({ message: "DB error: deleting course.", code: error.code })
        }

        if (!deleted?.length) return res.status(403).json({ message: "Unauthorized or course not found" })

        const { error: deleteThumbError } = await supabaseAdmin.storage
            .from("course-thumb")
            .remove([deleted[0].thumbnail_path]);

        if (deleteThumbError) {
            console.error("Thumbnail deletion from storage error:", deleteThumbError)
            return res.status(400).json({ message: "DB error: deleting thumbnail from storage.", code: deleteThumbError.code })
        }

        return res.status(200).json({ message: "Course deleted successfully" })
    } catch (error) {
        console.error("Error deleting course:", error.message)
        return res.status(500).json({ message: "Error deleting course" })
    }
}

export async function getCourseProgress(req, res) {
    const { courseId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data: course, error: courseError } = await userClient
            .from("courses")
            .select("*")
            .eq("id", courseId)

        if (courseError) {
            console.error("DB Error (getCourseProgress):", courseError)
            return res.status(500).json({ message: "Error fetching course progress.", error: courseError.code })
        }

        const { data: ifUserPurchased, error: ifUserPurchasedError } = await userClient
            .from("purchases")
            .select("*")
            .eq("user_id", req.userData.id)
            .eq("course_id", courseId)

        if (ifUserPurchasedError) {
            console.error("DB Error (getCourseProgress):", ifUserPurchasedError);
            return res.status(500).json({ message: "Error fetching course progress.", error: ifUserPurchasedError.code });
        }

        if (course.is_premium && ifUserPurchased.length === 0) {
            return res.status(403).json({ message: "Course not purchased, access restricted." });
        }
        if (ifUserPurchased.length === 0) return res.status(403).json({ message: "Course not purchased, access restricted." })

        const { data: videos, error: videosError } = await supabaseAdmin
            .from("videos")
            .select("id, module_id, modules!inner(course_id)")
            .eq("modules.course_id", String(courseId))

        if (videosError) {
            console.error("DB Error (getCourseProgress):", videosError)
            return res.status(500).json({ message: "Error fetching course progress.", error: videosError.code })
        }

        const { data: progress, error: progressError } = await userClient
            .from("progress")
            .select("video_id, completed, watched_duration")
            .eq("course_id", courseId)
            .eq("user_id", req.userData.id)

        if (progressError) {
            console.error("DB Error (getCourseProgress):", progressError)
            return res.status(500).json({ message: "Error fetching course progress.", error: progressError.code })
        }

        const totalVideos = videos.length
        const completedVideos = progress.filter(p => p.completed).length
        const progressPercent = totalVideos ? (completedVideos / totalVideos) * 100 : 0;

        return res.status(200).json({
            message: "Course progress fetched successfully.",
            progress: {
                totalVideos,
                completedVideos,
                progressPercent: Number(progressPercent.toFixed(2))
            }
        })
    } catch (error) {
        console.error("Unexpected error:", error);
        return res.status(500).json({ message: "Server error fetching course progress." });
    }
}

export async function getCourseAnalytics(req, res) {
    const { courseId } = req.params
    try {
        const { data, error } = await supabaseAdmin
            .from("purchases")
            .select("*")
            .eq("course_id", courseId)

        if (error) {
            console.error("DB Error (getCourseAnalytics):", error)
            return res.status(500).json({ message: "Error fetching course analytics.", error: error.code })
        }

        if (data.length === 0) {
            return res.status(404).json({ message: "Either course not found or no students enrolled yet or access restricted." })
        }

        const revenue = data.reduce((acc, currVal) => acc += currVal.amount, 0)
        return res.status(200).json({ studentCount: data.length, revenue })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error fetching course analytics." });
    }
}

export async function getDashboard(req, res) {
    const role = (req.query.role || "").toLowerCase();
    try {
        const userClient = getUserClient(req)
        if (role === "student") {
            const { data: stdPurchaseData, error: stdPurchaseDataError } = await userClient
                .from("purchases")
                .select("course_id, created_at, amount")
                .eq("user_id", req.userData.id)
                .eq("status", "paid")

            if (stdPurchaseDataError) {
                console.error("DB Error (getDashboard):", stdPurchaseDataError)
                return res.status(500).json({ message: "Error fetching purchase data of student.", error: stdPurchaseDataError.code })
            }

            if (stdPurchaseData.length === 0) {
                return res.status(404).json({ message: "The purchased courses no longer exist or are unavailable." });
            }

            const courseIds = stdPurchaseData.map(p => p.course_id)

            const { data: courseData, error: courseDataError } = await userClient
                .from("courses")
                .select("*")
                .in("id", courseIds)

            if (courseDataError) {
                console.error("DB Error (getDashboard):", courseDataError)
                return res.status(500).json({ message: "Error fetching course details based on purchase data of student.", error: courseDataError.code })
            }

            const structuredData = courseData.map(course => {
                const currCourse = stdPurchaseData.find(p => p.course_id === course.id)

                return { ...course, purchase_date: currCourse.created_at, amount_paid: currCourse.amount }
            })

            const dataWithThumb = await getDataWithThumb(structuredData)
            return res.status(200).json(dataWithThumb)
        } else if (role === "instructor") {
            if (req.userData.role === "student") return res.status(403).json({ message: "Not authorized, only instructors are allowed." })
            const { data: courseData, error: courseDataError } = await userClient
                .from("courses")
                .select("*")
                .eq("instructor_id", req.userData.id)

            if (courseDataError) {
                console.error("DB Error (getDashboard):", courseDataError)
                return res.status(500).json({ message: "Error fetching course details.", error: courseDataError.code })
            }

            if (courseData.length === 0) {
                return res.status(404).json({ message: "Instructor has not made any course yet." })
            }

            const dataWithThumb = await getDataWithThumb(courseData)
            return res.status(200).json(dataWithThumb)
        } else {
            return res.status(404).json({ message: `Role named "${role}" not found` })
        }
    } catch (error) {
        console.error("Error fetching puchase/course details:", error.message)
        return res.status(500).json({ message: "Error fetching puchase/course details" })
    }
}

function getDataWithThumb(data) {
    return Promise.all(
        data.map(async (c) => {
            if (!c.thumbnail_path?.trim()) return c;

            const { data: signedThumb, error } = await supabaseAdmin.storage
                .from("course-thumb")
                .createSignedUrl(c.thumbnail_path, 3600);

            if (error) {
                console.error("Thumbnail signed URL error:", error);
                return c;
            }

            return { ...c, thumbnail_signed_url: signedThumb.signedUrl };
        })
    );
}