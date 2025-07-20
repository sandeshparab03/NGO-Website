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


console.log(process.env.MONGO_URI)
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Routes
app.post("/api/contact", async (req, res) => {
  try {
    const { Name, LastName, Sender, Number, Message } = req.body;

    const newContact = new Contact({
      firstName: Name,
      lastName: LastName,
      email: Sender,
      number: Number,
      message: Message
    });

    await newContact.save();
    res.status(200).json({ message: "Form submitted successfully!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});