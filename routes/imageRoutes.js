import express from "express";
import { generateImage } from "../controllers/imageController.js";
import userAuth from "../middlewares/authMiddleware.js";

const imageRouter = express.Router();

imageRouter.post("/generate-img", userAuth, generateImage);

export default imageRouter;
