import express from "express";

import {
  createResearchPlan,
  getResearchPlans,
  getResearchPlanById
} from "../controllers/researchController.js";

const router = express.Router();

router.post("/plan", createResearchPlan);

router.get("/plans", getResearchPlans);

router.get("/plans/:id", getResearchPlanById);

export default router;
