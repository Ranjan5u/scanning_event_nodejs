import { Router } from "express";
const router = Router();
import { getSingleCompanyDetail, updateEventPerson, singleCompanyDetailGeneralPass, updateEventPersonGeneralPass, getScannerData, updateEventPersonFromEmaCard,sendOtp,refundOtpVerify } from "../controller/index.js";
router.post("/get_single_company_detail", getSingleCompanyDetail);
router.post("/update_event_person", updateEventPerson)
router.post("/get_single_company_detail_general_pass", singleCompanyDetailGeneralPass)
router.post("/update_event_person_general_pass", updateEventPersonGeneralPass)
router.post("/get_scanner_data", getScannerData)
router.post("/update_event_person_from_ema_card", updateEventPersonFromEmaCard)
router.post("/send_otp", sendOtp)
router.post("/verify_otp", refundOtpVerify)
export default router;
