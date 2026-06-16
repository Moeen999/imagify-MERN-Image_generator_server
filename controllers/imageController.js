import userModel from "../models/userModel.js";
import FormData from "form-data";
import axios from "axios";

export const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;
    const userId = req.userId;
    const user = await userModel.findById(userId);
    if (!user || !prompt) {
      return res.json({ success: false, message: "Please enter a prompt." });
    }

    if (user.credits === 0 || userModel.credits < 0) {
      return res.json({
        success: false,
        message: "No credits please purchase to generate images.",
        credits: user.credits,
      });
    }

    const formData = new FormData();
    formData.append("prompt", prompt);

    const { data } = await axios.post(
      `${process.env.CLIP_DROP_API_URL}/text-to-image/v1`,
      formData,
      {
        headers: {
          "x-api-key": process.env.CLIP_DROP_API,
        },
        responseType: "arraybuffer",
      },
    );

    const base64Img = Buffer.from(data, "binary").toString("base64");
    const resImg = `data:image/png;base64,${base64Img}`;
    await userModel.findByIdAndUpdate(user._id, {
      credits: user.credits - 1,
    });

    res.json({
      success: true,
      message: "Image Generated Successfuly!",
      credits: user.credits - 1,
      resImg,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};
