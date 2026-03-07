import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.json({ success: false, message: "All fields are required!" });
    }

    const isUser = await userModel.findOne({ email });
    if (isUser) {
      return res.json({
        success: false,
        message: "User already exists. Try with a different email.",
      });
    }
    const saltVal = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(password, saltVal);

    const userDetails = {
      name,
      email,
      password: hashedPass,
    };

    const newUser = await userModel(userDetails);
    const user = await newUser.save();

    const token = await jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({
      success: true,
      token,
      user: { name: user.name },
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error Occured!",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "User not found.",
      });
    }
    const isPassMatched = await bcrypt.compare(password, user.password);
    if (isPassMatched) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
      res.json({
        success: true,
        token,
        user: { name: user.name },
      });
    } else {
      return res.json({
        success: false,
        message: "Invalid email or password",
      });
    }
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error Occured!",
    });
  }
};

const userCredits = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId);
    res.json({
      success: true,
      credits: user.credits,
      user: { name: user.name },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error Occured!" });
  }
};

export { registerUser, loginUser, userCredits };
