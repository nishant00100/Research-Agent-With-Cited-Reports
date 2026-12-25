import { z } from "zod";

import ResearchPlan from "../models/ResearchPlan.js";
import generateResearchPlan from "../services/geminiService.js";

// Schema for validating user input
const inputSchema = z.object({
  research_question: z.string().trim().min(10).max(1000),

  depth: z.enum(["basic", "standard", "detailed"]),

  source_preference: z.enum([
    "any",
    "academic",
    "official",
    "news"
  ]),

  max_sub_questions: z.number().int().min(3).max(7)
});

// Generate and save a research plan
export const createResearchPlan = async (req, res) => {
  try {
    // Check the user's input is valid as required
    const validationResult = inputSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid research details",
        errors: validationResult.error.issues
      });
    }

    const userInput = validationResult.data;

    // Generate the plan using Gemini
    const generatedPlan = await generateResearchPlan(userInput);

    // Save the plan in MongoDB
    const savedPlan = await ResearchPlan.create({
      ...userInput,
      ...generatedPlan
    });

    return res.status(201).json({
      success: true,
      message: "Research plan created successfully",
      data: savedPlan
    });

  } catch (error) {
    console.error("Create research plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create research plan",
      error: error.message
    });
  }
};

// Get all recent research plans
export const getResearchPlans = async (req, res) => {
  try {
    const plans = await ResearchPlan.find()
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: plans
    });

  } catch (error) {
    console.error("Get research plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch research plans"
    });
  }
};

// Get one research plan using its ID
export const getResearchPlanById = async (req, res) => {
  try {
    const plan = await ResearchPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Research plan not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: plan
    });

  } catch (error) {
    console.error("Get research plan error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid research plan ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to fetch research plan"
    });
  }
};
