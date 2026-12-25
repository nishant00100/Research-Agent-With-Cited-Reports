import mongoose from "mongoose";

const subQuestionSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true
        },

        question: {
            type: String,
            required: true
        },

        objective: {
            type: String,
            required: true
        },

        priority: {
            type: String,
            enum: ["high", "medium", "low"],
            required: true
        },

        evidence_needed: {
            type: [String],
            default: []
        }
    },
    { _id: false }
);

const researchPlanSchema = new mongoose.Schema(
    {
        research_question: {
            type: String,
            required: true
        },

        research_title: {
            type: String,
            required: true
        },

        main_objective: {
            type: String,
            required: true
        },

        sub_questions: {
            type: [subQuestionSchema],
            required: true
        },

        research_scope: {
            type: String,
            required: true
        },

        expected_outcome: {
            type: String,
            required: true
        },
        depth: {
            type: String,
            enum: ["basic", "standard", "detailed"],
            required: true
        },

        source_preference: {
            type: String,
            enum: ["any", "academic", "official", "news"],
            required: true
        },

    },
    {
        timestamps: true
    }
);

const ResearchPlan = mongoose.model(
    "ResearchPlan",
    researchPlanSchema
);

export default ResearchPlan;