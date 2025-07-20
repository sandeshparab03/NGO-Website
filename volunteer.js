const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  name: String,
  email: String,
  number: String,
  address: String,
  about: String,
  skills: String,
  message: String
});

module.exports = mongoose.model('Volunteer', volunteerSchema);