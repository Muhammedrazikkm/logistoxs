const express = require("express");
const router = express.Router();
const Pricing = require("../models/Pricing");
const authMiddleware = require("../middleware/authMiddleware");

// create
router.post("/", authMiddleware, async (req, res) => {
  try {
    const pricing = await Pricing.create(req.body);
    res.status(201).json(pricing);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// get
router.get("/", async (req, res) => {
  try {
    const pricings = await Pricing.find().populate("country");
    res.json(pricings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// delete
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Pricing.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});
// update
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const pricing = await Pricing.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(pricing);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;