import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Routes
import eventRoutes from "./routes/eventRoutes.js"; // Assure-toi que le chemin est correct

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Test racine
app.get("/", (req, res) => {
  res.send("API OK");
});

// Routes événements
app.use("/api/events", eventRoutes);

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});
