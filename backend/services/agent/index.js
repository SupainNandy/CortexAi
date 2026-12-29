import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router from "./agents/routes/agent.route.js";

dotenv.config();

const port = process.env.PORT || 8003;

const app = express();
app.use(express.json());

// Health
app.get("/", (req, res) => {
    res.json({ message: "Hello from Agent server" });
});

app.use("/",router)

app.listen(port, () => {
    console.log(`Agent started at ${port}`);
    connectDB();
});
