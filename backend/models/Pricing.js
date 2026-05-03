const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  country: { type: mongoose.Schema.Types.ObjectId, ref: "Country" },
  transportType: { type: String, enum: ["air", "sea", "road"] },
  weight: Number,
  price: Number,
});

module.exports = mongoose.model("Pricing", schema);