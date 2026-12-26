import { useEffect, useState } from "react";

import {
    startWebResearch,
    getResearchSources
} from "../services/api";

function WebResearch({ plan }) {
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingSources, setLoadingSources] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [failedQuestions, setFailedQuestions] = useState([]);

    // Load already saved sources when this plan opens
    useEffect(() => {
        async function loadSources() {
            try {
                setLoadingSources(true);
                setError("");

                const data = await getResearchSources(plan._id);

                setSources(data.sources || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load research sources"
                );
            } finally {
                setLoadingSources(false);
            }
        }

        if (plan?._id) {
            loadSources();
        }
    }, [plan?._id]);

    // Start web research
    async function handleStartResearch() {
        try {
            setLoading(true);
            setError("");
            setMessage("");
            setFailedQuestions([]);

            const result = await startWebResearch(plan._id);

            setMessage(result.message);
            setFailedQuestions(result.failedQuestions || []);

            // Load newly saved sources
            const data = await getResearchSources(plan._id);

            setSources(data.sources || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong while searching the web"
            );
        } finally {
            setLoading(false);
        }
    }

    // Find sources belonging to a particular sub-question

    function getSourcesForQuestion(questionId) {
        return sources.filter(
            (source) =>
                Number(source.sub_question_id) === Number(questionId)
        );
    }


    if (!plan) {
        return null;
    }

    return (
        <div className="web-research-section">

            <div className="web-research-heading">
                <div>
                    <h2>Web Research</h2>

                    <p>
                        Search the internet and collect sources
                        for your research questions.
                    </p>
                </div>

                <button
                    onClick={handleStartResearch}
                    disabled={loading || loadingSources}
                    className="research-button"
                >
                    {loading ? "Searching..." : "Start Web Research"}
                </button>
            </div>

            {error && (
                <div className="research-error">
                    {error}
                </div>
            )}

            {message && (
                <div className="research-success">
                    {message}
                </div>
            )}

            {failedQuestions.length > 0 && (
                <div className="research-warning">
                    <h3>Some searches could not be completed</h3>

                    {failedQuestions.map((item) => (
                        <p key={item.sub_question_id}>
                            {item.question}: {item.error}
                        </p>
                    ))}
                </div>
            )}

            <div className="research-source-summary">
                <strong>{sources.length}</strong>
                <span> sources collected</span>
            </div>

            {loadingSources ? (
                <p>Loading saved sources...</p>
            ) : (
                <div className="research-question-list">

                    {plan.sub_questions?.map((question) => {
                        const questionSources =
                            getSourcesForQuestion(question.id);

                        return (
                            <div
                                className="research-question-group"
                                key={question.id}
                            >
                                <h3>
                                    {question.id}. {question.question}
                                </h3>

                                {questionSources.length === 0 ? (
                                    <p className="no-sources">
                                        No sources collected for this question yet.
                                    </p>
                                ) : (
                                    <div className="source-list">

                                        {questionSources.map((source) => (
                                            <div
                                                className="source-card"
                                                key={source._id}
                                            >
                                                <div className="source-domain">
                                                    {source.domain}
                                                </div>

                                                <h4>{source.title}</h4>

                                                <p>{source.content}</p>

                                                <div className="source-details">
                                                    <span>
                                                        Relevance:{" "}
                                                        {Math.round(
                                                            source.relevance_score * 100
                                                        )}%
                                                    </span>

                                                    {source.published_date && (
                                                        <span>
                                                            Published: {source.published_date}
                                                        </span>
                                                    )}
                                                </div>

                                                <a
                                                    href={source.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Visit original source
                                                </a>
                                            </div>
                                        ))}

                                    </div>
                                )}
                            </div>
                        );
                    })}

                </div>
            )}

            <p className="research-note">
                Search relevance is not the same as source reliability.
                Sources and claims will be checked in later research stages.
            </p>

        </div>
    );
}

export default WebResearch;
