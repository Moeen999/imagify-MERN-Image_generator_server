import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
const PORT = process.env.PORT;
const app = express();

app.use(express.json());
app.use(cors());
await connectDB();

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.listen(PORT, () => {
  console.log(`Server is running at port ${PORT}`);
});
