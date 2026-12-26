import { z } from "zod";

import mongoose from "mongoose";
import ResearchSource from "../models/ResearchSource.js";
import { searchWeb } from "../services/tavilyService.js";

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



function createSearchQuery(subQuestion, mainQuestion, sourcePreference) {
  let query = `${subQuestion} ${mainQuestion}`;

  // Add extra context based on the user's source preference
  if (sourcePreference === "academic") {
    query += " academic research papers and studies";
  }

  if (sourcePreference === "official") {
    query += " official reports and government sources";
  }

  if (sourcePreference === "news") {
    query += " latest news reports";
  }

  return query;
}


// Start web research for a saved research plan
export const startWebResearch = async (req, res) => {
  try {
    const { planId } = req.params;

    // Check whether the ID is valid
    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        message: "Invalid research plan ID"
      });
    }

    // Find the saved research plan
    const researchPlan = await ResearchPlan.findById(planId);

    if (!researchPlan) {
      return res.status(404).json({
        message: "Research plan not found"
      });
    }

    const subQuestions = researchPlan.sub_questions || [];

    if (subQuestions.length === 0) {
      return res.status(400).json({
        message: "This research plan has no sub-questions"
      });
    }

    // Decide how many results to request
    let maxResults = 5;

    if (researchPlan.depth === "basic") {
      maxResults = 3;
    } else if (researchPlan.depth === "detailed") {
      maxResults = 7;
    }

    // News preference uses Tavily's news search topic
    const topic =
      researchPlan.source_preference === "news"
        ? "news"
        : "general";

    const failedQuestions = [];
    let searchedQuestions = 0;

    // Search each sub-question one by one
    for (const subQuestion of subQuestions) {
      const searchQuery = createSearchQuery(
        subQuestion.question,
        researchPlan.research_question,
        researchPlan.source_preference
      );

      try {
        const searchResponse = await searchWeb(
          searchQuery,
          topic,
          maxResults
        );

        const results = searchResponse.results || [];

        // Save every valid search result
        for (const result of results) {
          if (!result.url) {
            continue;
          }

          let domain = "";

          try {
            domain = new URL(result.url).hostname;
          } catch {
            // Ignore results with invalid URLs
            continue;
          }

          // Save or update the source
          await ResearchSource.findOneAndUpdate(
            {
              research_plan_id: researchPlan._id,
              sub_question_id: subQuestion.id,
              url: result.url
            },
            {
              $set: {
                sub_question: subQuestion.question,
                search_query: searchQuery,
                title: result.title || "Untitled source",
                domain: domain,
                content: result.content || "",
                relevance_score: result.score || 0,
                published_date: result.publishedDate || "",
                favicon: result.favicon || ""
              }
            },
            {
              upsert: true,
              returnDocument: "after",
              setDefaultsOnInsert: true
            }
          );
        }

        searchedQuestions++;
      } catch (error) {
        console.error(
          `Search failed for sub-question ${subQuestion.id}:`,
          error.message
        );

        failedQuestions.push({
          sub_question_id: subQuestion.id,
          question: subQuestion.question,
          error: error.message
        });
      }
    }

    const totalSources = await ResearchSource.countDocuments({
      research_plan_id: researchPlan._id
    });

    return res.status(200).json({
      message: "Web research completed",
      planId: researchPlan._id,
      searchedQuestions: searchedQuestions,
      failedQuestions: failedQuestions,
      totalSources: totalSources
    });

  } catch (error) {
    console.error("Web research error:", error);

    return res.status(500).json({
      message: "Failed to complete web research",
      error: error.message
    });
  }
};


// Get all saved sources for a research plan
export const getResearchSources = async (req, res) => {
  try {
    const { planId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        message: "Invalid research plan ID"
      });
    }

    const researchPlan = await ResearchPlan.findById(planId);

    if (!researchPlan) {
      return res.status(404).json({
        message: "Research plan not found"
      });
    }

    const sources = await ResearchSource.find({
      research_plan_id: planId
    }).sort({
      relevance_score: -1,
      createdAt: -1
    });

    return res.status(200).json({
      totalSources: sources.length,
      sources: sources
    });

  } catch (error) {
    console.error("Get research sources error:", error);

    return res.status(500).json({
      message: "Failed to fetch research sources",
      error: error.message
    });
  }
};
