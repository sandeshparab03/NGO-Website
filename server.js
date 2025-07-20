const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");


// Updated model paths
const Contact = require("./models/contact");
const Volunteer = require("./models/volunteer");

dotenv.config();


const app = express();
const PORT = process.env.PORT || 5000;

// Serve static files from public directory
app.use(express.static(__dirname + '/public'));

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

// Serve index.html at root
const path = require('path');
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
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

// Volunteer Routes
app.post("/api/volunteer", async (req, res) => {
  try {
    console.log("👥 Received volunteer request body:", req.body);
    
    const { name, email, number, address, about, skills, message } = req.body;
    
    // Basic validation - only name and email are required
    if (!name || !email) {
      console.log("❌ Validation failed - name and email are required");
      return res.status(400).json({ error: "Name and email are required" });
    }

    console.log("✅ Volunteer validation passed, creating new volunteer...");
    
    const newVolunteer = new Volunteer({
      name,
      email,
      number,
      address,
      about,
      skills,
      message,
    });

    console.log("💾 Saving volunteer:", newVolunteer);
    
    const savedVolunteer = await newVolunteer.save();
    
    console.log("✅ Volunteer saved successfully:", savedVolunteer);
    console.log("📂 Saved to collection:", newVolunteer.constructor.collection.name);
    
    res.status(200).json({ 
      message: "Volunteer form submitted successfully!",
      id: savedVolunteer._id 
    });
  } catch (err) {
    console.error("❌ Error saving volunteer:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Add a route to fetch all volunteers for debugging
app.get("/api/volunteers", async (req, res) => {
  try {
    const volunteers = await Volunteer.find();
    console.log(`👥 Found ${volunteers.length} volunteers in database`);
    res.status(200).json(volunteers);
  } catch (err) {
    console.error("❌ Error fetching volunteers:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('🌐 Static files served from /public');
});