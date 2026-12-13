import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();

const port = process.env.PORT || 8002;

const app = express();
app.use(express.json());

// Health
app.get("/", (req, res) => {
    res.json({ message: "Hello from chat server" });
});

app.listen(port, () => {
    console.log(`Chat started at ${port}`);
    connectDB();
});
