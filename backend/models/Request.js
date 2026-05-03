const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    name: String,
    phone: String,
    country: { type: mongoose.Schema.Types.ObjectId, ref: "Country" },
    transportType: String,
    weight: Number,
    basePrice: Number,
    documentFee: Number,
    totalPrice: Number,
    status: { type: String, default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", schema);