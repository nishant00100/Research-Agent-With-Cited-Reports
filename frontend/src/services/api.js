
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

// Generate a new research plan
export const createResearchPlan = async (formData) => {
  const response = await API.post("/research/plan", formData);

  return response.data;
};

// Get recent research plans
export const getResearchPlans = async () => {
  const response = await API.get("/research/plans");

  return response.data;
};

// Get one research plan by ID
export const getResearchPlanById = async (id) => {
  const response = await API.get(`/research/plans/${id}`);

  return response.data;
};



export const startWebResearch = async (planId) => {
  const response = await API.post(
    `/research/${planId}/search`
  );

  return response.data;
};

export const getResearchSources = async (planId) => {
  const response = await API.get(
    `/research/${planId}/sources`
  );

  return response.data;
};
