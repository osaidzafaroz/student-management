
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = require("../app");

app.use(cors());
app.use(express.json());

app.use("/api/students", require("../server/routes/students"));

module.exports = app;
