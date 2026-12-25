
import { useState } from "react";

function ResearchForm({ onGenerate, loading }) {
  const [researchQuestion, setResearchQuestion] = useState("");
  const [depth, setDepth] = useState("standard");
  const [sourcePreference, setSourcePreference] = useState("any");
  const [maxQuestions, setMaxQuestions] = useState(5);

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = {
      research_question: researchQuestion,
      depth: depth,
      source_preference: sourcePreference,
      max_sub_questions: Number(maxQuestions)
    };

    onGenerate(formData);
  };

  return (
    <form className="research-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>What do you want to research?</label>

        <textarea
          value={researchQuestion}
          onChange={(event) =>
            setResearchQuestion(event.target.value)
          }
          placeholder="Example: How is AI changing healthcare in India?"
          minLength={10}
          maxLength={1000}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Research depth</label>

          <select
            value={depth}
            onChange={(event) => setDepth(event.target.value)}
          >
            <option value="basic">Basic</option>
            <option value="standard">Standard</option>
            <option value="detailed">Detailed</option>
          </select>
        </div>

        <div className="form-group">
          <label>Preferred sources</label>

          <select
            value={sourcePreference}
            onChange={(event) =>
              setSourcePreference(event.target.value)
            }
          >
            <option value="any">Any sources</option>
            <option value="academic">Academic sources</option>
            <option value="official">Official sources</option>
            <option value="news">News sources</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Maximum sub-questions: {maxQuestions}</label>

        <input
          type="range"
          min="3"
          max="7"
          value={maxQuestions}
          onChange={(event) =>
            setMaxQuestions(event.target.value)
          }
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Creating your research plan..." : "Generate Research Plan"}
      </button>
    </form>
  );
}

export default ResearchForm;
