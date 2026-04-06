import stripe from "stripe";
import userModel from "../models/userModel.js";
import { plans } from "../constants/plans.js";
const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

const buyCredits = async (req, res) => {
  try {
    const { planId } = req.body;
    const userId = req.userId;
    const userData = await userModel.findById(userId);
    if (!userData || !planId) {
      return res.json({ success: false, message: "Missing Details" });
    }

    const plan = plans.find((p) => p.id === planId);
    if (!plan) {
      return res.json({ success: false, message: "Plan not found" });
    }

    const line_items = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${plan.id} Plan`,
            description: plan.desc,
          },
          unit_amount: plan.price * 100,
        },
        quantity: 1,
      },
    ];

    const session = await stripeInstance.checkout.sessions.create({
      success_url: `${process.env.CURR_URL}/verify-payment?success=true&planId=${planId}&userId=${userId}`,
      cancel_url: `${process.env.CURR_URL}/verify-payment?success=false`,
      line_items: line_items,
      mode: "payment",
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { planId, success } = req.body;
    const userId = req.userId;

    if (success === "true") {
      const plan = plans.find((p) => p.id === planId);
      const userData = await userModel.findById(userId);
      const newCredits = userData.credits + plan.credits;
      await userModel.findByIdAndUpdate(userId, { credits: newCredits });

      res.json({
        success: true,
        message: `${plan.credits} Credits Added Successfully`,
      });
    } else {
      res.json({ success: false, message: "Payment Failed" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { buyCredits, verifyPayment };
