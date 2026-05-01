import express from "express";
import {
    getResolvedReports,
    getReportById,
    verifyReport,
    rejectReport
} from "../Controllers/verifierController.js";

import protect from "../Middleware/authMiddleware.js";

const router = express.Router();

// 🔹 Get all resolved (completed) reports
router.get("/get-resolved-reports", protect, getResolvedReports);

// 🔹 Get single report detail
router.get("/reports/:id", protect, getReportById);

// 🔹 Verify report → approve + give points
router.put("/reports/:id/verify", protect, verifyReport);

// 🔹 Reject report → send back to pending
router.put("/reports/:id/reject", protect, rejectReport);

export default router;
