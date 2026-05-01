import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import path from "path";

dotenv.config();

import authRoutes from "./Routes/authRoutes.js";
import reportRoutes from "./Routes/CitizenRoutes/reportRoutes.js";
import workerRoutes from "./Routes/workerRoutes.js";
import notificationRoutes from "./Routes/notificationRoutes.js";
import verifierRoutes from "./Routes/verifierRoutes.js";
import redeemRoutes from "./Routes/redeemRoutes.js";
const app = express();
 
// Request Logger Middleware
app.use((req, res, next) => {
    console.log("-----------------------------------------");
    console.log(`[${new Date().toLocaleTimeString()}] INCOMING REQUEST:`);
    console.log(`Method: ${req.method}`);
    console.log(`URL: ${req.url}`);
    console.log("Headers:", JSON.stringify(req.headers, null, 2));
    console.log("-----------------------------------------");
    next();
});

app.get("/api/test-server", (req, res) => {
    console.log("!!! TEST ROUTE HIT !!!");
    res.json({ status: "ok", message: "Backend is reachable through ngrok!" });
});


// Middleware
app.use(express.json({ limit: '50mb' })); // Increased limit for Base64 images
app.use(cors());

// Serve static files from uploads folder
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

console.log("Mounting routes...");
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/worker", workerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/verifier", verifierRoutes);
app.use("/api/rewards", redeemRoutes);

app.get("/api/rewards/test", (req, res) => {
    res.json({ message: "Rewards path is working!" });
});

// Catch-all for unmatched routes
app.use((req, res) => {
    console.log(`Unmatched Request: ${req.method} ${req.url}`);
    res.status(404).json({ message: `Route ${req.url} not found` });
});

// DB Connect
connectDB();

// Server start
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});