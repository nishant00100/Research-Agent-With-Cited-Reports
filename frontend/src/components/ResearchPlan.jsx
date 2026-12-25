
function ResearchPlan({ plan }) {
  if (!plan) {
    return null;
  }

  return (
    <div className="plan-container">
      <div className="plan-header">
        <p className="section-label">YOUR RESEARCH PLAN</p>

        <h2>{plan.research_title}</h2>

        <p>{plan.main_objective}</p>
      </div>

      <div className="plan-section">
        <h3>Research Questions</h3>

        {plan.sub_questions.map((item) => (
          <div className="question-card" key={item.id}>
            <div className="question-top">
              <h4>
                {item.id}. {item.question}
              </h4>

              <span className={`priority ${item.priority}`}>
                {item.priority}
              </span>
            </div>

            <p>
              <strong>Objective:</strong> {item.objective}
            </p>

            <p><strong>Evidence needed:</strong></p>

            <ul>
              {item.evidence_needed.map((evidence, index) => (
                <li key={index}>{evidence}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="plan-section">
        <h3>Research Scope</h3>
        <p>{plan.research_scope}</p>
      </div>

      <div className="plan-section">
        <h3>Expected Outcome</h3>
        <p>{plan.expected_outcome}</p>
      </div>

      <p className="saved-message">
        Your research plan has been saved successfully.
      </p>
    </div>
  );
}

export default ResearchPlan;
