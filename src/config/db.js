import dns from "node:dns";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log("DB CONNECTED!");
    } catch (error) {
        console.error("MongoDB Error:", error);
        process.exit(1);
    }
};

export default connectDB;