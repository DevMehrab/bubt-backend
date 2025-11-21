import resourceRoutes from "./routes/resourceRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import trackingRoutes from "./routes/trackingRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import consumptionRoutes from "./routes/consumptionRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import wasteRoutes from "./routes/wasteRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import analysisRoutes from "./routes/analysisRoute.js";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import morgan from "morgan";

dotenv.config();

const app = express();

app.use(cors());

// ❌ Move these 2 up
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();
app.use(morgan("dev"));

app.use("/api/upload", uploadRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/consumption", consumptionRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/waste", wasteRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analysis", analysisRoutes);
app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).json({ message: "Server Error", error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
