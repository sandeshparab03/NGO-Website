const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");
const Contact = require("./models/contact");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// MongoDB Connection with better error handling
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    console.log("📍 Connected to database:", mongoose.connection.db.databaseName);
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Add connection event listeners
mongoose.connection.on('connected', () => {
  console.log('📡 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('📴 Mongoose disconnected');
});

// Routes
app.post("/api/contact", async (req, res) => {
  try {
    console.log("📝 Received request body:", req.body);
    
    const { Name, LastName, Sender, Number, Message } = req.body;
    
    // Basic validation
    if (!Name || !LastName || !Sender || !Number || !Message) {
      console.log("❌ Validation failed - missing fields");
      return res.status(400).json({ error: "All fields are required" });
    }

    console.log("✅ Validation passed, creating new contact...");
    
    const newContact = new Contact({
      firstName: Name,
      lastName: LastName,
      email: Sender,
      number: Number,
      message: Message,
    });

    console.log("💾 Saving contact:", newContact);
    
    const savedContact = await newContact.save();
    
    console.log("✅ Contact saved successfully:", savedContact);
    console.log("📂 Saved to collection:", newContact.constructor.collection.name);
    
    res.status(200).json({ 
      message: "Form submitted successfully!",
      id: savedContact._id 
    });
  } catch (err) {
    console.error("❌ Error saving contact:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Add a route to fetch all contacts for debugging
app.get("/api/contacts", async (req, res) => {
  try {
    const contacts = await Contact.find();
    console.log(`📊 Found ${contacts.length} contacts in database`);
    res.status(200).json(contacts);
  } catch (err) {
    console.error("❌ Error fetching contacts:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});