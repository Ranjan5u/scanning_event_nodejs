import { Router } from "express";
const router = Router();
import { excel_export } from "../controller/index.js";
router.get('/export/excel/member/data', excel_export);
export default router;
