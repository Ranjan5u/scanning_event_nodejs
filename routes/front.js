import { Router } from "express";
const router = Router();
import { get_view_report, get_general_report } from "../controller/frontController.js";
import { reportLogin, otpVerified, list, export_person_report } from "../controller/index.js";
import { isAuthenticated } from "../middleware/index.js";
router.get('/report/login', reportLogin);
router.post('/verify-otp', otpVerified);
router.get('/list', isAuthenticated, list);
router.get('/export-person-report/:id', isAuthenticated, export_person_report);
router.get('/person/view/report', isAuthenticated, get_view_report)
router.get('/general/pass/view/report', isAuthenticated, get_general_report)
export default router;
