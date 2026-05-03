const express = require("express");
const router = express.Router();
const Pricing = require("../models/Pricing");
const DocumentFee = require("../models/DocumentFee");

router.get("/", async (req, res) => {
  try {
    const { country, type, weight } = req.query;

    const pricing = await Pricing.findOne({
      country,
      transportType: type,
      weight: { $gte: weight },
    }).sort({ weight: 1 });

    let basePrice = pricing ? pricing.price : null;

    const doc = await DocumentFee.findOne();
    let documentFee = 0;

    if (doc && doc.enabled) {
      documentFee =
        doc.type === "global" ? doc.fees.global : doc.fees[type] || 0;
    }

    const totalPrice = basePrice !== null ? basePrice + documentFee : null;

    res.json({ basePrice, documentFee, totalPrice });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;