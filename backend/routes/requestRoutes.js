const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const authMiddleware = require("../middleware/authMiddleware");

// create
router.post("/", async (req, res) => {
  try {
    const newRequest = await Request.create(req.body);
    res.status(201).json(newRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// get all
router.get("/", authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find().populate("country");
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// update status
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updatedRequest = await Request.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updatedRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;