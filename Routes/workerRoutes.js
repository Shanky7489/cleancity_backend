import express from "express";
import {
    getAllReports,
    getReportById,
    updateReport,
    getWorkerStats
} from "../Controllers/workerController.js";
import protect from "../Middleware/authMiddleware.js";

const router = express.Router();

router.get("/getall-reports", protect, getAllReports);
router.get("/reports/:id", protect, getReportById);
router.put("/update-reports/:id", protect, updateReport);
router.get("/worker-dashboard", protect, getWorkerStats);

export default router;