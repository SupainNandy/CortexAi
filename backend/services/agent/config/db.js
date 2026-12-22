import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("Database connection successfuly done");
    } catch (err) {
        console.log("Database connection error", err);
    }
};

export default connectDB;
