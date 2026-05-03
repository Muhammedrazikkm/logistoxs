require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/countries", require("./routes/countryRoutes"));
app.use("/api/pricing", require("./routes/pricingRoutes"));
app.use("/api/document-fee", require("./routes/documentFeeRoutes"));
app.use("/api/price", require("./routes/priceRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));

app.listen(process.env.PORT, () =>
  console.log(`Server running on ${process.env.PORT}`)
);