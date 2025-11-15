import dotenv from "dotenv"
import crypto from "crypto"

dotenv.config()

const orderId = "order_RdyUlW2HBNtYo9"
const paymentId = "pay_test1234abcd"

const signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex")

console.log("Signature", signature)

// d73fe0dfb756be12695f4f5ed987aae3ab25029b8f2d3c04d105a48542f28f17