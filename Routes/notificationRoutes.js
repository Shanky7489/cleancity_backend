import express from "express";
import { getMyNotifications, markAsRead } from "../Controllers/notificationController.js";
import protect from "../Middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyNotifications);
router.put("/read/:id", protect, markAsRead);

export default router;
