const express = require("express");
const router = express.Router();
const DocumentFee = require("../models/DocumentFee");
const authMiddleware = require("../middleware/authMiddleware");

// get
router.get("/", async (req, res) => {
  try {
    const docFee = await DocumentFee.findOne();
    res.json(docFee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// create/update
router.post("/", authMiddleware, async (req, res) => {
  try {
    let doc = await DocumentFee.findOne();
    if (doc) {
      doc = await DocumentFee.findByIdAndUpdate(doc._id, req.body, { new: true });
    } else {
      doc = await DocumentFee.create(req.body);
    }
    res.json(doc);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;