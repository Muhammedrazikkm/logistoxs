const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  type: { type: String, enum: ["global", "per_transport"], default: "global" },
  fees: {
    global: { type: Number, default: 0 },
    air: Number,
    sea: Number,
    road: Number,
  },
  enabled: { type: Boolean, default: true },
});

module.exports = mongoose.model("DocumentFee", schema);