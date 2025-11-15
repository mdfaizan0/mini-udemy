import Razorpay from "razorpay";
import dotenv from "dotenv"
import crypto from "crypto"
import { getUserClient } from "../supabase/supabaseHelpers.js";
import { supabaseAdmin } from "../supabase/supabaseAdmin.js";

dotenv.config()

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});


export async function createOrder(req, res) {
    const { course_id } = req.body
    const user_id = req.userData.id
    try {
        const { data: courseData, error: courseDataError } = await supabaseAdmin
            .from("courses")
            .select("*")
            .eq("id", course_id)
            .single()

        if (courseDataError) {
            console.error("DB Error (createOrder):", courseDataError)
            return res.status(500).json({ message: "Error fetching course details.", error: courseDataError.code })
        }

        const amountInPaise = courseData.price * 100
        const order = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
            notes: { user_id, course_id }
        })

        return res.status(201).json({
            success: true,
            message: "Payment order created temporarily.",
            order_id: order.id,
            amount: order.amount,
            currency: order.currency
        })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error while creating payment order." });
    }
}

export async function verifyPayment(req, res) {
    const {
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        course_id,
        amount
    } = req.body
    const user_id = req.userData.id;
    try {
        const generated_sign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex")

        if (razorpay_signature !== generated_sign) {
            return res.status(400).json({ message: "Invalid signature, payment failed." })
        }

        const userClient = getUserClient(req)

        const { data: purchaseExist, error: purchaseExistError } = await supabaseAdmin
            .from("purchases")
            .select("users!inner(name), courses!inner(title), payment_id, order_id, amount, status")
            .eq("user_id", user_id)
            .eq("course_id", course_id)
            .maybeSingle()

        if (purchaseExistError && purchaseExistError.code !== "PGRST116") {
            console.error("DB Error (verifyPayment):", purchaseExistError);
            return res.status(500).json({ message: "Error checking existing purchase." });
        }

        if (purchaseExist) {
            return res.status(409).json({
                message: "User already purchased the course.",
                purchase: {
                    studentName: purchaseExist.users.name,
                    courseTitle: purchaseExist.courses.title,
                    payment_id: purchaseExist.payment_id,
                    order_id: purchaseExist.order_id,
                    amount: purchaseExist.amount,
                    status: purchaseExist.status,
                },
            });
        }

        const { error: purchaseError } = await supabaseAdmin
            .from("purchases")
            .insert([
                {
                    user_id,
                    course_id,
                    payment_id: razorpay_payment_id,
                    order_id: razorpay_order_id,
                    amount: (amount / 100).toFixed(2),
                    status: "paid"
                }
            ], { upsert: false })

        if (purchaseError) {
            console.error("DB Error (verifyPayment):", purchaseError)
            return res.status(500).json({ message: "Error while adding purchase details.", error: purchaseError.code })
        }

        return res.status(200).json({ message: "Payment verified and course unlocked.", success: true })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error while verifying payment." });
    }
}

export async function checkPurchase(req, res) {
    const course_id = req.params.courseId
    const user_id = req.userData.id
    try {
        const { data, error } = await supabaseAdmin
            .from("purchases")
            .select("id, status")
            .eq("user_id", user_id)
            .eq("course_id", course_id)
            .single()

        if (error?.code === "PGRST116") {
            return res.status(400).json({message: "Student has not purchased the course."})
        }
            
        if (error) {
            console.error("DB Error (checkPurchase):", error)
            return res.status(500).json({ message: "Error while adding purchase details.", error: error.code })
        }

        if (data && data.status === "paid") {
            return res.json({ success: true, purchased: true });
        } else {
            return res.json({ success: true, purchased: false });
        }
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error while checking for purchase." });
    }
}