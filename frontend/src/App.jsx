
import { useEffect, useState } from "react";

import ResearchForm from "./components/ResearchForm";
import ResearchPlan from "./components/ResearchPlan";

import WebResearch from "./components/WebResearch";

import {
  createResearchPlan,
  getResearchPlans,
  getResearchPlanById
} from "./services/api";

function App() {
  const [currentPlan, setCurrentPlan] = useState(null);
  const [recentPlans, setRecentPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load recent plans when the page opens
  useEffect(() => {
    loadRecentPlans();
  }, []);

  const loadRecentPlans = async () => {
    try {
      const result = await getResearchPlans();

      setRecentPlans(result.data);
    } catch (error) {
      console.log("Could not load recent plans:", error);
    }
  };

  // Generate a new research plan
  const handleGenerate = async (formData) => {
    try {
      setLoading(true);
      setError("");
      setCurrentPlan(null);

      const result = await createResearchPlan(formData);

      setCurrentPlan(result.data);

      // Refresh the recent plans list
      await loadRecentPlans();

    } catch (error) {
      console.error("Research plan error:", error);

      setError(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Open an earlier research plan
  const handleOpenPlan = async (id) => {
    try {
      setError("");

      const result = await getResearchPlanById(id);

      setCurrentPlan(result.data);

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    } catch (error) {
      console.error("Open plan error:", error);

      setError("Unable to open this research plan.");
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-content">
          <p className="brand">RESEARCH AGENT</p>

          <h1>
            Turn your questions into
            <span> structured research.</span>
          </h1>

          <p className="hero-description">
            Start with a question. Let AI organize your research
            into clear objectives and smaller questions.
          </p>
        </div>
      </header>

      <main className="main-content">
        <section className="form-section">
          <div className="section-heading">
            <p className="section-label">STEP 01</p>
            <h2>Start your research</h2>
            <p>Tell us what you want to investigate.</p>
          </div>

          <ResearchForm
            onGenerate={handleGenerate}
            loading={loading}
          />

          {error && (
            <p className="error-message">{error}</p>
          )}
        </section>

        {loading && (
          <div className="loading-message">
            Gemini is preparing your research plan...
          </div>
        )}

        {currentPlan && (
          <ResearchPlan plan={currentPlan} />
        )}
        {currentPlan && (
          <WebResearch plan={currentPlan} />
        )}

        <section className="history-section">
          <p className="section-label">YOUR WORKSPACE</p>
          <h2>Recent research plans</h2>

          {recentPlans.length === 0 ? (
            <p className="empty-message">
              Your saved research plans will appear here.
            </p>
          ) : (
            <div className="history-list">
              {recentPlans.map((plan) => (
                <button
                  className="history-item"
                  key={plan._id}
                  onClick={() => handleOpenPlan(plan._id)}
                >
                  <span>{plan.research_title}</span>
                  <span className="history-arrow">View →</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        Research Agent · Built with MERN and Gemini AI
      </footer>
    </div>
  );
}

export default App;
