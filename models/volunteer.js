const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  email: { 
    type: String, 
    required: true,
    trim: true,
    lowercase: true 
  },
  number: { 
    type: String,
    trim: true 
  },
  address: { 
    type: String,
    trim: true 
  },
  about: { 
    type: String,
    trim: true 
  },
  skills: { 
    type: String,
    trim: true 
  },
  message: { 
    type: String,
    trim: true 
  },
  date: { 
    type: Date, 
    default: Date.now 
  }
}, {
  collection: "Volunteer" // Force exact collection name
});

// Add debugging middleware
volunteerSchema.post('save', function(doc) {
  console.log('✅ Volunteer document saved:', doc._id);
});

volunteerSchema.pre('save', function(next) {
  console.log('💾 About to save volunteer to collection:', this.constructor.collection.name);
  next();
});

module.exports = mongoose.model('Volunteer', volunteerSchema);