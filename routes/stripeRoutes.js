import express from "express";
import userAuth  from "../middlewares/authMiddleware.js";
import { buyCredits, verifyPayment } from "../controllers/paymentController.js";

const paymentRouter = express.Router();

paymentRouter.post("/buy-credits", userAuth, buyCredits);
paymentRouter.post("/verify-payment", userAuth, verifyPayment);

export default paymentRouter;
