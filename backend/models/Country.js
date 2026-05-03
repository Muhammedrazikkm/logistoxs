const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  name: { type: String, unique: true, required: true },
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model("Country", schema);