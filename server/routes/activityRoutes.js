
import express from "express";
import { getProjectActivities } from "../controllers/activityController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get activity history for a project
router.get("/project/:projectId", protect, getProjectActivities);

export default router;
