require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");

// DB
const DatabaseConnection = require("./app/config/dbcon");
DatabaseConnection();

// Define JSON //
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ROUTE //
app.use(require("./app/routes/index"));

const port = 3006;

app.listen(port, () => {
  console.log("Server running on port", port);
});
