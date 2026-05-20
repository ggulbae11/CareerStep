import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export interface RecommendationItem {
  job_id: string;
  company_name: string;
  job_title: string;
  location?: string;
  career_level?: string;
  deadline?: string;
  url?: string;
  match_score: number;
  match_level: string;
  matched_skills: string[];
  missing_skills: string[];
  strong_points: string[];
  weak_points: string[];
  reason: string;
  improvement_advice: string[];
  resume_edit_advice: string[];
  recommended_project_ideas: string[];
}

export interface RecommendationResponse {
  recommendation_run_id: string;
  status: string;
  results: RecommendationItem[];
}

export interface SkillGapAnalysis {
  missing_skills: string[];
  resume_gaps: string[];
  learning_roadmap: string[];
  recommended_projects: string[];
  resume_improvement: string[];
  application_strategy: string[];
}

export const recommendationApi = {
  run: async (payload: {
    user_id: number;
    resume_id: number;
    job_limit?: number;
    top_k?: number;
  }) => {
    const { data } = await api.post("/recommendations/run", payload);
    return data as RecommendationResponse;
  },

  getSkillGap: async (resumeId: number, jobMongoId: string) => {
    const { data } = await api.get("/recommendations/skill-gap", {
      params: { user_resume_id: resumeId, job_mongo_id: jobMongoId },
    });
    return data as SkillGapAnalysis;
  },

  saveJob: async (userId: number, jobMongoId: string, memo?: string) => {
    const { data } = await api.post("/recommendations/saved", {
      user_id: userId,
      job_posting_mongo_id: jobMongoId,
      memo,
    });
    return data;
  },

  getSavedJobs: async (userId: number) => {
    const { data } = await api.get(`/recommendations/saved/user/${userId}`);
    return data;
  },

  updateSavedJob: async (savedId: number, payload: { status?: string; memo?: string }) => {
    const { data } = await api.patch(`/recommendations/saved/${savedId}`, payload);
    return data;
  },

  deleteSavedJob: async (savedId: number) => {
    const { data } = await api.delete(`/recommendations/saved/${savedId}`);
    return data;
  },
};
