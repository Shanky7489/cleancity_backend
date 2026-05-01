import express from "express";
import {
    createReport,
    getMyReports,
    getReportById
} from "../../Controllers/CitizenController/reportController.js";
import protect from "../../Middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-report", protect, createReport); // create report
router.get("/get-my-report", protect, getMyReports); // citizen reports
router.get("/:id", protect, getReportById); // get single report detail
// router.get("/get-all-report", protect, getAllReports); // admin/worker (Not implemented yet)

export default router;