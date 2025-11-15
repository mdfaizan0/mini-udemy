import express from "express"
import { verifyUser } from "../middlewares/verifyUser.js"
import { checkPurchase, createOrder, verifyPayment } from "../controllers/payment.controller.js"

const paymentRouter = express.Router()

paymentRouter.post("/create-checkout-session", verifyUser, createOrder)
paymentRouter.post("/verify", verifyUser, verifyPayment)
paymentRouter.get("/check/:courseId", verifyUser, checkPurchase);

export default paymentRouter