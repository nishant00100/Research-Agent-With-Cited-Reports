import mongoose from "mongoose";

const researchSourceSchema = new mongoose.Schema(
  {
    // Research plan to which this source belongs
    research_plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ResearchPlan",
      required: true
    },

    // ID of the sub-question that found this source
    sub_question_id: {
      type: Number,
      required: true
    },

    sub_question: {
      type: String,
      required: true
    },

    // Actual query sent to Tavily
    search_query: {
      type: String,
      required: true
    },

    title: {
      type: String,
      default: "Untitled source"
    },

    url: {
      type: String,
      required: true
    },

    domain: {
      type: String,
      default: ""
    },

    // Relevant text returned by Tavily
    content: {
      type: String,
      default: ""
    },

    // Tavily's relevance score, not a trust score
    relevance_score: {
      type: Number,
      default: 0
    },

    published_date: {
      type: String,
      default: ""
    },

    favicon: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Prevent the same URL being saved twice
// for the same plan and sub-question.
researchSourceSchema.index(
  {
    research_plan_id: 1,
    sub_question_id: 1,
    url: 1
  },
  {
    unique: true
  }
);

const ResearchSource = mongoose.model(
  "ResearchSource",
  researchSourceSchema
);

export default ResearchSource;
