import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export interface CrawlingRequest {
  sources: string[];
  keyword: string;
  limit: number;
  location?: string;
  career_level?: string;
}

export interface CrawlingTask {
  task_id: string;
  status: string;
  collected_count: number;
  target_count: number;
  message?: string;
}

export interface JobPosting {
  _id: string;
  source: string;
  url?: string;
  company_name: string;
  job_title: string;
  location?: string;
  employment_type?: string;
  career_level?: string;
  salary?: string;
  job_description?: string;
  requirements?: string;
  preferred?: string;
  tech_stack?: string[];
  deadline?: string;
  crawled_at: string;
  analysis?: {
    job_category: string;
    required_skills: string[];
    preferred_skills: string[];
    main_tasks: string[];
    required_experience_years: number;
    is_entry_level_available: boolean;
  };
}

export const crawlingApi = {
  startCrawling: async (payload: CrawlingRequest) => {
    const { data } = await api.post("/crawling/jobs", payload);
    return data as { task_id: string; status: string };
  },

  getTaskStatus: async (taskId: string) => {
    const { data } = await api.get(`/crawling/tasks/${taskId}`);
    return data as CrawlingTask;
  },

  uploadSampleJobs: async (jobs: Partial<JobPosting>[]) => {
    const { data } = await api.post("/crawling/jobs/sample", jobs);
    return data as { message: string };
  },

  listJobs: async (limit = 50, skip = 0) => {
    const { data } = await api.get("/crawling/jobs", { params: { limit, skip } });
    return data as { total: number; jobs: JobPosting[] };
  },

  getJobCount: async () => {
    const { data } = await api.get("/crawling/jobs/count");
    return data as { count: number };
  },
};
