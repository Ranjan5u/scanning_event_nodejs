import { Router } from "express";
import pool from "../db.js";
const router = Router();
router.get("/qr", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM event_booking");
    res.status(200).json(rows);

    // res.send("router setup for qr...");
  } catch (err) {
    console.log("some err occured", err);
  }
});

export default router;
