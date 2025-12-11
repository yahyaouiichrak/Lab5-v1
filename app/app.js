// 📦 Import des modules
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// 🚀 Initialisation de l'application
const app = express();
const PORT = process.env.PORT || 3000;

// 🌐 Middlewares
app.use(cors());
app.use(express.json());

// 🗂️ Servir les fichiers statiques du frontend
app.use(express.static(path.join(__dirname, "public")));

// 🔗 Connexion à MongoDB
const MONGO_URI =
  process.env.MONGO_URI ||
  `mongodb://${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DB}`;

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// 🧬 Définition du modèle Mongoose
const DataSchema = new mongoose.Schema({
  name: String,
  email: String,
});

const Data = mongoose.model("Data", DataSchema);

// 📡 API Routes

// Récupérer la liste des données
app.get("/api/list", async (req, res) => {
  try {
    const items = await Data.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Error fetching data" });
  }
});

// Soumettre une nouvelle donnée
app.post("/api/submit", async (req, res) => {
  const { name, email } = req.body;
  try {
    const newItem = new Data({ name, email });
    await newItem.save();
    res.status(201).json({ message: "Data saved successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error saving data" });
  }
});

// Exposer la configuration côté client
app.get("/config", (req, res) => {
  res.json({ apiUrl: process.env.API_URL });
});

// 🧭 Servir index.html pour toute autre route (SPA fallback)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 🏁 Lancer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});