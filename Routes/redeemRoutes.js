import express from "express";
import { redeemPoints, getMyPoints } from "../Controllers/redeemController.js";
import protect from "../Middleware/authMiddleware.js";

const router = express.Router();

router.post("/redeem", protect, redeemPoints);
router.get("/points", protect, getMyPoints);

export default router;