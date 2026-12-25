import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

// Validate the structure returned by Gemini
const researchPlanSchema = z.object({
  research_title: z.string(),
  main_objective: z.string(),

  sub_questions: z.array(
    z.object({
      id: z.number(),
      question: z.string(),
      objective: z.string(),
      priority: z.enum(["high", "medium", "low"]),
      evidence_needed: z.array(z.string())
    })
  ).min(3).max(7),

  research_scope: z.string(),
  expected_outcome: z.string()
});

const generateResearchPlan = async (userInput) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL;

  if (!apiKey || !modelName) {
    throw new Error("Gemini API key or model name is missing");
  }

  // Create Gemini client
  const ai = new GoogleGenAI({
    apiKey: apiKey
  });

  // Prepare instructions for Gemini
  const prompt = `
    You are an expert research planning assistant.

    Create a clear and useful research plan based on the
    user's research question.

    Research question: ${userInput.research_question}

    Research depth: ${userInput.depth}

    Preferred sources: ${userInput.source_preference}

    Maximum sub-questions: ${userInput.max_sub_questions}

    Instructions:
    1. Create a meaningful research title.
    2. Write the main research objective.
    3. Break the question into smaller research questions.
    4. Do not create more sub-questions than the requested maximum.
    5. Create at least 3 sub-questions.
    6. Give each question a clear objective.
    7. Assign high, medium or low priority.
    8. Mention what evidence is needed for each question.
    9. Define the research scope.
    10. Explain the expected outcome.

    Return only structured JSON matching the required schema.
  `;

  // Ask Gemini to generate the research plan
  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,

    config: {
      responseMimeType: "application/json",

      responseJsonSchema: {
        type: "object",

        properties: {
          research_title: {
            type: "string"
          },

          main_objective: {
            type: "string"
          },

          sub_questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "integer"
                },
                question: {
                  type: "string"
                },
                objective: {
                  type: "string"
                },
                priority: {
                  type: "string",
                  enum: ["high", "medium", "low"]
                },
                evidence_needed: {
                  type: "array",
                  items: {
                    type: "string"
                  }
                }
              },
              required: [
                "id",
                "question",
                "objective",
                "priority",
                "evidence_needed"
              ]
            }
          },

          research_scope: {
            type: "string"
          },

          expected_outcome: {
            type: "string"
          }
        },

        required: [
          "research_title",
          "main_objective",
          "sub_questions",
          "research_scope",
          "expected_outcome"
        ]
      }
    }
  });

  // Convert Gemini's response into JavaScript data
  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  const generatedPlan = JSON.parse(response.text);

  // Check that the generated data has the correct structure
  const validationResult = researchPlanSchema.safeParse(
    generatedPlan
  );

  if (!validationResult.success) {
    throw new Error("Gemini returned an invalid research plan");
  }

  // Make sure Gemini respected the user's requested limit
  if (
    generatedPlan.sub_questions.length >
    userInput.max_sub_questions
  ) {
    throw new Error("Gemini generated too many sub-questions");
  }

  return generatedPlan;
};

export default generateResearchPlan;
