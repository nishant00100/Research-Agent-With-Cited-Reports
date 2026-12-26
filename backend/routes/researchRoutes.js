import express from "express";

import {
  createResearchPlan,
  getResearchPlans,
  getResearchPlanById,
  startWebResearch,
  getResearchSources
} from "../controllers/researchController.js";

const router = express.Router();

router.post("/plan", createResearchPlan);
router.get("/plans", getResearchPlans);
router.get("/plans/:id", getResearchPlanById);

router.post("/:planId/search", startWebResearch);
router.get("/:planId/sources", getResearchSources);

export default router;
