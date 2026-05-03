require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const connectDB = require("./config/db");

const seedUsers = async () => {
  await connectDB();
  const admins = [
    { name: "Admin One", username: "admin1", email: "admin1@logistox.com", password: "12345678", isFirstLogin: true },
    { name: "Admin Two", username: "admin2", email: "admin2@logistox.com", password: "12345678", isFirstLogin: true }
  ];
  
  for (const admin of admins) {
    const exists = await User.findOne({ username: admin.username });
    if (!exists) {
      await User.create(admin);
      console.log(`Seeded user: ${admin.username}`);
    } else {
      console.log(`User already exists: ${admin.username}`);
    }
  }
  process.exit();
};

seedUsers();
