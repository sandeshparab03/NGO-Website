const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  number: { type: String },
  message: { type: String, required: true },
  date: { type: Date, default: Date.now }
}, {
  collection: "Contact" // This forces the exact collection name
});

// Add some debugging
contactSchema.post('save', function(doc) {
  console.log('✅ Document saved:', doc._id);
});

contactSchema.pre('save', function(next) {
  console.log('💾 About to save document to collection:', this.constructor.collection.name);
  next();
});

module.exports = mongoose.model("Contact", contactSchema);