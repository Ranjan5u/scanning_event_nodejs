import express from "express";
import bodyParser from "body-parser";
import pool from "./db.js";
import fs from "fs";
import csv from "csv-parser";
import "dotenv/config";
import pass from "./routes/pass.js";
const app = express();
const PORT = process.env.PORT;
app.use(bodyParser.json());

app.use("/pass", pass);

app.listen(PORT || 3000, () => {
  console.log(`Listening at port ${PORT}`);
});
